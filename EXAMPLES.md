# Reproducing the examples

[English demo](https://chidori31.github.io/chidori31/) · [Демо на русском](https://chidori31.github.io/chidori31/ru/)

The pages display recorded outputs. Each scenario is a link you can copy. Switching views does not call GitHub, Bitrix24, 1C or an external document service. All order and document data is synthetic.

## CI replay

Use [Runbend at 92994ca](https://github.com/chidori31/runbend/tree/92994ca94f780510725533ba824f1ccba915393e) and the bundled [Vite snapshot](https://github.com/chidori31/runbend/blob/92994ca94f780510725533ba824f1ccba915393e/src/input/sample.json). After building, run these from the Runbend repository.

```sh
node dist/runbend.mjs --demo --job 161260266265 --json
node dist/runbend.mjs --demo --job 161260266313 --json
node dist/runbend.mjs --demo --job 161260266265 --job 161260266313 --json
node dist/runbend.mjs --demo --step "Test serve" --json
```

The figure shows three of the nine timed jobs. Each row in [the data](src/observations.json) contains the original start, original finish and projected finish in seconds. macOS and Windows ran Node 26. The Ubuntu row ran Node 22. In these four cases the three rows include the last matrix job. The final gate starts three seconds later and lasts four seconds. The projections preserve the observed gaps. Actual runtime can vary with queues, caching and runner availability.

## Reconciliation

Follow the [SyncGuard walkthrough at e93f04e](https://github.com/chidori31/SyncGuard/blob/e93f04eacef121bdcb9da89e8e8e1f9da361e0a7/README.en.md) on a fresh demo database. Run `baseline`, `outage`, then `healthy` in that order. The API responses provide the run status, number of checked entities, open incidents and amount at risk. Each observation row contains a deal ID, deal amount, order amount and outcome. With HTTP 503 there are no new observations. The view retains the previous deal amounts for context.

## Delivery terms

Use the [two synthetic files at d404859](https://github.com/chidori31/document-intelligence/tree/d4048594e2dc7f7b179358fb8b53b17ed0427e98/examples) and the [CLI guide](https://github.com/chidori31/document-intelligence/blob/d4048594e2dc7f7b179358fb8b53b17ed0427e98/README.en.md). Start in an empty collection. Compare after each of the following steps.

1. Index only `contract.txt` to get `insufficient_evidence`.
2. Add `annex.txt` with `15 рабочих дней` to get `conflict`. [Download the report](docs/assets/terms-report.md).
3. Reindex the annex with `10 рабочих дней` to get `consistent`.
4. Reindex it with `10 дней` to get `ambiguous`.

The exit codes shown are for `compare --require-consistent`. The rules only recognize supported phrasings.

## Buyer cabinet

Use [the demo order at acc1e14](https://github.com/chidori31/buyer-cabinet/blob/acc1e14cc50f943ced41242081cc19e10a030fbb/order.json) in the default scenario. Search for `тройник`. The two rows have IDs 5 and 10. Only the first has a price. [The CSV](docs/assets/tees.csv) comes from `positionsCsv` after filtering. Its delimiter is a semicolon and its decimal separator is a comma.

## Class waitlist

Start [Training at 5ac28e4](https://github.com/chidori31/training-booking-system/tree/5ac28e4dbea2cd0036a40556062339fb0d6f6ddd) with its [demo stack](https://github.com/chidori31/training-booking-system/blob/5ac28e4dbea2cd0036a40556062339fb0d6f6ddd/README.en.md). Use three separate sessions for fictional participants A, B and C. For the one-seat class, let A sign up and confirm, then let B and C join in that order. Record the three views together. Repeat the observation after A cancels, B confirms and A rejoins.

The snapshots come from `upcomingWorkouts` after each group of `changeBooking` calls on PostgreSQL 16. The three entries in each `participants` array are in A/B/C order. Each pair is the current status and position, with `null` for an absent value. The portfolio combines three test users' views for teaching. Each actual dashboard displays just its own status and position.

## Device updates

Use the isolated [CampusOps tests at 0a68efb](https://github.com/chidori31/campusops-infrastructure-lab/blob/0a68efbfc50aaeec63179d44190d3f6a52aed403/tests/test_patch.py). The starting laptop has serial `LAB-PATCH`, status `active` and an assigned employee. A second device has serial `LAB-2`. Start each case from that same state.

Send each `request` in [the snapshots](src/observations.json) to `PATCH /devices/{id}` using FastAPI TestClient with PostgreSQL 18. Read the stored row with `GET /devices/{id}` after each response, including failures. `code` is the HTTP status from PATCH. `serial`, `status` and `assigned` describe the subsequent GET. The employee identifier is represented only by whether it still matches.

## Local development

Use Node.js 22+ and run `node src/build.mjs` followed by `node --test src/examples.test.mjs`. The build reads the checked-in snapshots and writes both HTML pages. Serve `docs` with `python -m http.server 8000 --bind 127.0.0.1 --directory docs`. No dependencies are required. The font files are Golos Text under the [SIL Open Font License](docs/assets/FONT-LICENSE.txt).
