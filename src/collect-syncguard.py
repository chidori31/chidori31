"""Run from the pinned SyncGuard backend. Only the in-memory examples are used."""

import json
import sys
from datetime import UTC, datetime, timedelta
from decimal import Decimal
from pathlib import Path
from typing import get_args

sys.path.insert(0, str(Path.cwd()))

from app.rules import RuleSpec, evaluate
from app.scenarios import Scenario, fixture

START = datetime(2026, 1, 1, 9, tzinfo=UTC)
NOW = START + timedelta(minutes=10)
LIMITS = range(1, 12)


def minute(stamp: datetime) -> int:
    seconds = (stamp - START).total_seconds()
    if not 0 <= seconds < 3600 or seconds % 60:
        raise ValueError("This example uses whole minutes in the 09:00 UTC hour.")
    return int(seconds) // 60


def rub(amount: Decimal) -> str:
    if amount != amount.quantize(Decimal("0.01")):
        raise ValueError("Unexpected fraction of a kopeck")
    return format(amount, ".2f")


def collect(name: Scenario) -> dict:
    bitrix, one_c = fixture(name, START, NOW)
    if not bitrix.healthcheck() or not one_c.healthcheck():
        # No successful read means no evaluation and no total.
        return {"available": False, "deals": [], "checks": []}

    deals, orders = bitrix.fetch_entities(), one_c.fetch_entities()
    if any(entity.attributes.currency != "RUB" for entity in [*deals, *orders]):
        raise ValueError("The example assumes RUB")

    checks = []
    observed = []
    for limit in LIMITS:
        rule = RuleSpec(maximum_delay=limit * 60)
        rows = []
        total = Decimal("0.00")
        violations = 0
        for deal in deals:
            result = evaluate(rule, deal, orders, NOW)
            matched = [order for order in orders if order.external_id in result.matched_ids]
            if limit == LIMITS.start:
                observed.append(
                    {
                        "id": deal.external_id,
                        "won": minute(deal.attributes.status_changed_at),
                        "amount": rub(deal.attributes.amount),
                        "orders": [
                            {
                                "id": order.external_id,
                                "created": minute(order.created_at),
                                "amount": rub(order.attributes.amount),
                            }
                            for order in matched
                        ],
                    }
                )
            if result.matched_ids != [o["id"] for o in observed[len(rows)]["orders"]]:
                raise ValueError("Changing the time limit changed the matching orders")
            total += result.value_at_risk
            violations += int(result.violation)
            rows.append(
                {
                    "outcome": result.outcome,
                    "deadline": minute(result.deadline),
                    "risk": rub(result.value_at_risk),
                    "severity": result.severity,
                }
            )
        checks.append({"limit": limit, "total": rub(total), "violations": violations, "rows": rows})
    return {"available": True, "deals": observed, "checks": checks}


def main() -> None:
    result = {
        "start": START.isoformat(),
        "checked": minute(NOW),
        "default": RuleSpec().maximum_delay // 60,
        "scenarios": {name: collect(name) for name in get_args(Scenario)},
    }
    # Stable bytes across Windows and Unix so the checked-in capture can be verified.
    sys.stdout.buffer.write((json.dumps(result, indent=2) + "\n").encode("utf-8"))


if __name__ == "__main__":
    main()
