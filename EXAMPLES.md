# Reproducing the examples

[English demo](https://chidori31.github.io/chidori31/) · [Демо на русском](https://chidori31.github.io/chidori31/ru/)

The pages display recorded outputs. Each scenario is a link you can copy. Switching views does not call GitHub, Bitrix24, 1C or an external document service. All order and document data is synthetic.

## CI replay

Use [Runbend v0.2.0](https://github.com/chidori31/runbend/tree/v0.2.0) and the bundled [Vite snapshot](https://github.com/chidori31/runbend/blob/v0.2.0/src/input/sample.json). After building, run these from the Runbend repository.

```sh
node dist/runbend.mjs --demo --job 161260266265 --json
node dist/runbend.mjs --demo --job 161260266313 --json
node dist/runbend.mjs --demo --job 161260266265 --job 161260266313 --json
node dist/runbend.mjs --demo --step "Test serve" --json
node dist/runbend.mjs --demo --step "Test serve" --vs --target 4m --json
```

The final command reproduces [the comparison in the profile](https://chidori31.github.io/runbend/#demo=vite&target=240&cap=50&a_step=Test+serve&a_cut=50). Alternative A removes 172 job seconds and saves 51 elapsed seconds. B removes three seconds from the initial check and 133 from macOS. B finishes 85 seconds earlier while removing 36 fewer job seconds. The [signed differences](src/samples.json) are B minus A. The profile graphic is the viewer’s native PNG export.

The figure shows three of the nine timed jobs. Each row in [the data](src/observations.json) contains the original start, original finish and projected finish in seconds. macOS and Windows ran Node 26. The Ubuntu row ran Node 22. In these four cases the three rows include the last matrix job. The final gate starts three seconds later and lasts four seconds. The projections preserve the observed gaps. Actual runtime can vary with queues, caching and runner availability.

### Do the estimates repeat?

The [next 11 Vite runs](https://chidori31.github.io/runbend/series/) share the reference workflow's nine timed jobs and dependency edges. Their median projected saving for halving the macOS job was 52 seconds. Halving the exact `Test serve` step across all six jobs saved a projected 31–46 seconds on each run. See the [complete selection window, normalized snapshots and independent timing checks](https://github.com/chidori31/runbend/tree/ec02baf/docs/series).

### Replay three examples offline

Download [the v0.4.0 CLI](https://github.com/chidori31/runbend/releases/download/v0.4.0/runbend.mjs) and run any of the three commands from that folder with Node.js 22.18 or newer. The first example compares two possible changes to the original Vite run. The second applies one change to the next 11 comparable runs. Both datasets are inside the file.

```sh
node runbend.mjs --demo --step "Test serve" --vs --target 4m
node runbend.mjs --series --demo --step "Test serve"
node runbend.mjs --series --demo --job "Build&Test: node-26, macos-latest" --explain
```

In the third output, find [#34840](https://chidori31.github.io/runbend/series/#work). The macOS job drops from 210 to 105 seconds. Windows finishes 24 seconds later than the original macOS job and still has zero slack after the cut. The sum of durations rounded up separately falls from 23 to 21 minutes. CI stays at 4:30. This is a timing estimate. Runbend has no billing information.

[Two plans](docs/assets/runbend-cli.png) · [Results for 11 runs](docs/assets/runbend-cli-series.png) · [18-second GIF](docs/assets/runbend-cli.gif)

The previews show the first two commands with added highlighting. They were recorded on v0.3.0. Their output was checked against v0.4.0. The GIF animates the commands being entered. It does not measure execution time.

### Five Runbend builds

[Compare from one public link](https://chidori31.github.io/runbend/rank/) or download [the five timing snapshots](https://chidori31.github.io/chidori31/assets/runbend-five.json) to reproduce the result offline. These are first-attempt successes for Runbend's CI on `main`, collected on 30 December 2026 using [#21](https://github.com/chidori31/runbend/actions/runs/52854067007/attempts/1) as the starting point. Each snapshot includes its own attempt URL. [Run selection and exclusions](https://github.com/chidori31/runbend/blob/c46b0f2ae51efdc07b990ab3fb658b1f48e63916/docs/ranking.md).

Use the same [v0.4.0 CLI](https://github.com/chidori31/runbend/releases/download/v0.4.0/runbend.mjs) as above, in the folder containing `runbend-five.json`.

```sh
node runbend.mjs --series runbend-five.json --job "Publish viewer" --explain
node runbend.mjs --series runbend-five.json --job "Tests on macos-latest with Node 26" --explain
```

| Time saved in seconds | #13 | #17 | #19 | #20 | #21 | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Halve publication | 4 | 5 | 5 | 5 | 4 | 5 |
| Halve macOS tests | 12 | 0 | 7 | 12 | 0 | 7 |

Publication runs after four checks. In #21, macOS finishes at 33s. Browser tests finish at 64s. Publication starts 8s later and takes 9s. Cutting that last job by 4 whole seconds moves the finish from 81s to 77s. Someone waiting only for test results would still wait 64s. Both projections keep recorded start gaps fixed.

### What if the runner never starts?

[Runbend's own build](https://github.com/chidori31/runbend/actions/runs/52544963177/attempts/1) spent 902 seconds waiting for a macOS runner. Its timestamped job had no runner and no steps. Three other jobs ran for 26, 26 and 11 seconds. The 63 seconds of work overlap with the wait.

From a checkout of [v0.3.0](https://github.com/chidori31/runbend/tree/v0.3.0), after building, try the [trimmed job timings](https://github.com/chidori31/runbend/blob/v0.3.0/examples/cancelled-before-start.json).

```sh
node dist/runbend.mjs examples/cancelled-before-start.json --job 162572162547 --percent 50
```

The projection stays at **15:02**. The cancelled job is held at its recorded finish, with zero work available to cut. See [the import rule and its limits](https://github.com/chidori31/runbend/blob/v0.3.0/docs/cli.md#when-a-cancelled-job-never-got-a-runner).

## Reconciliation

Follow the [SyncGuard walkthrough at e93f04e](https://github.com/chidori31/SyncGuard/blob/e93f04eacef121bdcb9da89e8e8e1f9da361e0a7/README.en.md) on a fresh demo database. Run `baseline`, `outage`, then `healthy` in that order. The API responses provide the run status, number of checked entities, open incidents and amount at risk. Each observation row contains a deal ID, deal amount, order amount and outcome. With HTTP 503 there are no new observations. The view retains the previous deal amounts for context.

### SyncGuard deadlines

[Try the rule](https://chidori31.github.io/chidori31/syncguard/deadlines/) · [По-русски](https://chidori31.github.io/chidori31/ru/syncguard/deadlines/) · [Recorded results](src/syncguard-checks.json)

A zero total alone cannot tell you whether the synchronization succeeded. With the default five-minute limit, the [late order](https://chidori31.github.io/chidori31/syncguard/deadlines/#delay-5-5821) has the right amount and still triggers a warning. A [missing order after two minutes](https://chidori31.github.io/chidori31/syncguard/deadlines/#pending-5-5821) can still arrive on time. [Three timely orders](https://chidori31.github.io/chidori31/syncguard/deadlines/#healthy-5-5821) also produce ₽0. When [1C is unavailable](https://chidori31.github.io/chidori31/syncguard/deadlines/#outage), there is no new total.

The explorer shows independent checks. It has no history. Change the limit to see both edges of the rule. An [order created exactly at the deadline](https://chidori31.github.io/chidori31/syncguard/deadlines/#delay-6-5821) qualifies as on time. A [complete lookup returning no match at the deadline](https://chidori31.github.io/chidori31/syncguard/deadlines/#pending-2-5821) counts as a missing order. The bars measure time from the deal closing. Every check uses 09:10 UTC. The closing time in the pending fixture is 09:08 UTC.

[The capture script](src/collect-syncguard.py) runs the [Python rule](https://github.com/chidori31/SyncGuard/blob/082476cda42a2e240150f259fd5a3725787a746f/backend/app/rules.py) on [in-memory fixtures](https://github.com/chidori31/SyncGuard/blob/082476cda42a2e240150f259fd5a3725787a746f/backend/app/scenarios.py). Six successful reads × 11 time limits × three deals give 198 decisions. The seventh fixture fails its health check before any deal is evaluated. Totals and order amounts are decimal strings in RUB. The browser only selects recorded decisions and draws the timing bars.

To reproduce the data, place the two repositories side by side and activate a clean Python 3.12 environment. Start from the directory above both repositories. Use a fresh clone of SyncGuard for the listed revision.

```sh
git clone https://github.com/chidori31/SyncGuard.git
cd SyncGuard
git checkout --detach 082476cda42a2e240150f259fd5a3725787a746f
cd backend
python -m pip install -c constraints.txt pydantic
python ../../chidori31/src/collect-syncguard.py > observed.json
git diff --no-index ../../chidori31/src/syncguard-checks.json observed.json
```

An empty diff confirms the capture. The collector writes UTF-8 bytes with LF line endings. Use a shell that preserves binary stdout, such as Bash or PowerShell 7.4 or newer. No service credentials are required.

The [offline download](docs/assets/syncguard.zip) contains both languages, JavaScript, CSS, local fonts and the font license. Extract it before opening `en.html` or `ru.html`. The copy button shares the public version of that example. To regenerate the archive after editing the pages, run `node src/build.mjs`, then `python src/package-syncguard.py` from the portfolio root. Use `python src/package-syncguard.py --check` to compare each entry without writing a file.

## Delivery terms

Use the [two synthetic files at 8e08c10](https://github.com/chidori31/document-intelligence/tree/8e08c101df5daee37b2bab0b4b28a1672d874359/examples) and the [CLI guide](https://github.com/chidori31/document-intelligence/blob/8e08c101df5daee37b2bab0b4b28a1672d874359/README.en.md). Start in an empty collection. Compare after each of the following steps.

1. Index only `contract.txt` to get `insufficient_evidence`.
2. Add `annex.txt` with `15 рабочих дней` to get `conflict`. [Download the report](docs/assets/terms-report.md).
3. Reindex the annex with `10 рабочих дней` to get `consistent`.
4. Reindex it with `10 дней` to get `ambiguous`.

Each state has its own printable HTML file. Run the following after each step, using a fresh output name each time. The selection always includes both IDs. Until the annex is indexed, the file only reports the missing evidence.

```sh
python cli.py --db demo.db --org demo compare --document-id contract --document-id annex --format html --output result.html --require-consistent
```

The CLI emits a report even on exit code 3. The four results are [missing evidence](docs/assets/terms-insufficient_evidence.html), [different terms](docs/assets/terms-conflict.html), [matching terms](docs/assets/terms-consistent.html) and [unspecified day type](docs/assets/terms-ambiguous.html). These are the exact outputs of the [offline formatter](https://github.com/chidori31/document-intelligence/blob/8e08c101df5daee37b2bab0b4b28a1672d874359/comparison_report.py). Only supported phrasings are recognized.

## Buyer cabinet

Open the [English demo](https://chidori31.github.io/buyer-cabinet/en/) and search for `tee`, or enter `тройник` in [Russian](https://chidori31.github.io/buyer-cabinet/). Both views use [the same order](https://github.com/chidori31/buyer-cabinet/blob/c5b524505189e850031489eeb5bd6eb43449f25d/order.json). Rows 5 and 10 match. Only row 5 has a price. The [English CSV](docs/assets/tees-en.csv) uses commas and decimal points. The [Russian CSV](docs/assets/tees.csv) uses semicolons and decimal commas. Both are the actual downloads from the filtered demo.

Select the print icon beside CSV to print only those two rows. With that filter the quoted subtotal is ₽5,880. Compare it with the [complete sheet](https://chidori31.github.io/buyer-cabinet/docs/quote-en.pdf) covering all ten rows. The payer details stay outside the print view.

## Class waitlist

Start [Training at 5ac28e4](https://github.com/chidori31/training-booking-system/tree/5ac28e4dbea2cd0036a40556062339fb0d6f6ddd) with its [demo stack](https://github.com/chidori31/training-booking-system/blob/5ac28e4dbea2cd0036a40556062339fb0d6f6ddd/README.en.md). Use three separate sessions for fictional participants A, B and C. For the one-seat class, let A sign up and confirm, then let B and C join in that order. Record the three views together. Repeat the observation after A cancels, B confirms and A rejoins.

The snapshots come from `upcomingWorkouts` after each group of `changeBooking` calls on PostgreSQL 16. The three entries in each `participants` array are in A/B/C order. Each pair is the current status and position, with `null` for an absent value. The portfolio combines three test users' views for teaching. Each actual dashboard displays just its own status and position.

The [confirmation example](https://chidori31.github.io/chidori31/#queue-confirmed) includes a [calendar file](docs/assets/workout.ics) saved from a separate two-account test of [Training at 4357e00](https://github.com/chidori31/training-booking-system/tree/4357e00). After the first participant cancelled, the second confirmed the promoted reservation. The file captures the 45-minute class on 30 December 2026 at 09:00 Moscow time. Only the class is identified. There is no attendee or calendar subscription.

## PostgreSQL and the booking deadline

[Explore the first run](https://chidori31.github.io/chidori31/training/clock/#crossed-1) or [set the deadline exactly at the check](https://chidori31.github.io/chidori31/training/clock/#try-1-6638). The transaction clock stays at zero. The wall clock reads 6.638 ms in this run. Move the start one microsecond later to allow the booking.

The [CSV](docs/assets/booking-clock.csv) contains 20 pairs recorded with [the two-session SQL example at cbce9a8](https://github.com/chidori31/training-booking-system/tree/cbce9a815483af8adf3d5f3589d382e65c0adf5e/examples/booking-clock) on PostgreSQL 16.16. All data is synthetic. From that repository, run `docker compose -f examples/booking-clock/compose.yaml run --rm clock` once per pair. The first session checks PostgreSQL's lock table for the blocked request. The second runs the time predicates after it acquires the row.

Preserve each pair in output order with a shared pair number. The three offsets are decimal milliseconds since the start of the second transaction. [The build](src/clock.mjs) converts them to integer microseconds and checks the event order and both SQL answers. Fresh timing values will vary. Use the results to check event ordering. They say little about production latency.

The page shows recorded values by default. **Move the start** holds both clock readings from the crossed trial fixed and moves only the class start. This is a hypothetical comparison. The browser does not run PostgreSQL. [The application tests](https://github.com/chidori31/training-booking-system/blob/cbce9a815483af8adf3d5f3589d382e65c0adf5e/tests/booking.test.mjs#L190-L243) verify actual seat counts.

### Which readings include the wait?

In the [four predictions exercise](https://chidori31.github.io/chidori31/training/clock/#statements), compare the statement clock from the locking `SELECT` with the one from the next command. The new [40 trials](docs/assets/booking-statements.csv) were recorded separately with [the two-command example at 1854501](https://github.com/chidori31/training-booking-system/tree/185450124de8096f63a4b4176721505fd08c8fb4/examples/booking-clock). Use the same Docker Compose command above. Each run prints two tables covering the same pair of trials.

Join the rows by trial name within each pair. The six offsets are **integer microseconds** since `BEGIN`. For the first crossed trial, the locking command arrived at 422 µs, the wait began at 2230 µs, the class started at 2502 µs and the next command arrived at 4134 µs. Its final time check was at 4787 µs. Thus `now()` and the first `statement_timestamp()` both allow the booking. The second `statement_timestamp()` and the final `clock_timestamp()` both close it.

The last four CSV columns contain these decisions in order, with 1 for open and 0 for closed. [The build](src/clock-practice.mjs) checks all four decisions against the recorded times. The two **What if** options use the crossed trace and move only the deadline to test strict inequality. Predictions stay in the page.

## Device updates

Use the isolated [CampusOps tests at 0a68efb](https://github.com/chidori31/campusops-infrastructure-lab/blob/0a68efbfc50aaeec63179d44190d3f6a52aed403/tests/test_patch.py). The starting laptop has serial `LAB-PATCH`, status `active` and an assigned employee. A second device has serial `LAB-2`. Start each case from that same state.

Send each `request` in [the snapshots](src/observations.json) to `PATCH /devices/{id}` using FastAPI TestClient with PostgreSQL 18. Read the stored row with `GET /devices/{id}` after each response, including failures. `code` is the HTTP status from PATCH. `serial`, `status` and `assigned` describe the subsequent GET. The employee identifier is represented only by whether it still matches.

## News drafts

The [browser editor](https://chidori31.github.io/university-news-crossposter/) uses the Russian workshop by default. Keep one photo and choose **Скачать JSON**. The resulting `news-review/v1` file should match the second command below after JSON parsing. The [English editor](https://chidori31.github.io/university-news-crossposter/#en) starts with a translated draft, so its counts differ. The [browser tests](https://github.com/chidori31/university-news-crossposter/blob/db1883a0d715115dd7c5c077761ddaa3aea7202a/tests/editor.browser.mjs) compare exports with the Python implementation.

Use [University News at 3df4db3](https://github.com/chidori31/university-news-crossposter/tree/3df4db323affcdc00f9f8c8de3a3aa0f6bb2e407). From the root of that repository, run the following with Python 3.12.

```sh
python -m app.preview --demo --json
python -m app.preview --demo --attachments 1 --json --html review.html
```

These reproduce the first two states and [the offline report](docs/assets/workshop.html). The source is a fictional workshop notice in Russian. Its link uses example.org. No live platform is contacted.

For the other two states, read `examples/workshop.txt` as UTF-8, strip the final line break and append 743 or 744 lowercase ASCII `x` characters. Feed the resulting UTF-8 bytes to `python -m app.preview - --attachments 1 --json` without appending another line break. The [measurements](src/samples.json) count characters in the serialized strings. The 1,024-character cutoff belongs to this version of the editor. The report makes no external API calls.

## Assignment filters

Use [VSM Training at 3c8f8c7](https://github.com/chidori31/vsm-training-platform/tree/3c8f8c72f2047910d9ae211d4f92fc818812e5a7). The [eight-person fixture](https://github.com/chidori31/vsm-training-platform/blob/3c8f8c72f2047910d9ae211d4f92fc818812e5a7/docs/screenshots/group.png) has eight fictional participants in the initial row order. Numbers 01–08 correspond to the display order. Rows 01, 04, 07 and 08 have completed runs, 02 and 05 are active and 03 and 06 have yet to start.

The [recorded outputs](src/samples.json) list visible rows and the number of enabled review actions after each filter was clicked in the actual instructor component with that fixture. Hidden positions stay visible as muted placeholders here so you can follow the same person between views. The application itself removes filtered rows. [Component tests](https://github.com/chidori31/vsm-training-platform/blob/3c8f8c72f2047910d9ae211d4f92fc818812e5a7/frontend/src/training/Roster.test.tsx) exercise the behavior on a smaller fixture.

## Local development

Use Node.js 22+ and run `node src/build.mjs` followed by `node --test src/examples.test.mjs src/deadlines.test.mjs`. The build reads the checked-in snapshots and writes two index pages, sixteen walkthroughs, two deadline explorers and a sitemap. Serve `docs` with `python -m http.server 8000 --bind 127.0.0.1 --directory docs`. No dependencies are required. The font files are Golos Text under the [SIL Open Font License](docs/assets/FONT-LICENSE.txt).

## Sharing an example

Select a scenario and choose **Copy link** to share a direct link to the localized walkthrough. For example, [a 1C outage](https://chidori31.github.io/chidori31/syncguard/#checks-outage) opens the two unresolved incidents at once. The language switch keeps that selection. Only the public project address and the selected scenario are copied. When clipboard access is unavailable, the page selects the address for manual copying.

Use **Save PNG** to send the exact result. The site has a 1200 × 630 image for each of the 30 scenarios in both languages. These images only load on request. The scenario after `#` determines which panel opens in the browser. Link previews can show the project's default image, so attach the downloaded PNG when the exact selection matters.

[The same order after payment](https://chidori31.github.io/buyer-cabinet/en/#paid/pending) opens the full buyer cabinet with only the unavailable item visible. The URL holds a scenario and a row filter. It omits search text.

### Refresh the share cards

The PNG files are already checked in. To refresh them after editing a case, run `node src/build.mjs` and use an optional local Playwright installation with Chromium. From the repository root run

```sh
node --input-type=module -e "import { makeCards } from './src/cards.mjs'; import { chromium } from 'playwright'; await makeCards(chromium)"
node --test src/examples.test.mjs src/deadlines.test.mjs
```

Pass `'msedge'` as a second argument to use an installed Edge browser. The tool opens local HTML with networking disabled. It renders the same panels used in the walkthroughs and checks that they fit the 1200 × 630 frame.

To check link copying, saved images, both terminal commands, the deadline controls and the offline ZIP download on a temporary loopback server, run the following with the same Playwright installation. The check provides a test clipboard and leaves the system clipboard untouched.

```sh
node --input-type=module -e "import { checkSharing } from './src/sharing.browser.mjs'; import { chromium } from 'playwright'; await checkSharing(chromium)"
```

To regenerate the two SyncGuard deadline previews from the same rendered chart, run this alongside the card command.

```sh
node --input-type=module -e "import { makeDeadlineCards } from './src/deadline-card.mjs'; import { chromium } from 'playwright'; await makeDeadlineCards(chromium)"
```

To rebuild the booking example previews, run the following command with the same Playwright installation.

```sh
node --input-type=module -e "import { makeClockCards } from './src/clock-card.mjs'; import { chromium } from 'playwright'; await makeClockCards(chromium)"
```

## Search and link previews

The [sitemap](https://chidori31.github.io/chidori31/sitemap.xml) lists the English and Russian pages. Each project has one walkthrough per language. SyncGuard deadlines and the PostgreSQL clock example each have dedicated pages in both languages. The fragment at the end of a shared URL selects a scenario on that page.

The short text file beside the sitemap is the public [IndexNow verification file](https://www.indexnow.org/documentation) for this site directory. It contains only the public identifier. Building these pages makes no submissions.
