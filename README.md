## Developer tools & data checks

I build tools in Python and TypeScript for tracing slow CI runs, missing orders and conflicting documents.

[**Try eight projects in your browser →**](https://chidori31.github.io/chidori31/) · [How the examples work](https://github.com/chidori31/chidori31/blob/main/EXAMPLES.md) · [По-русски](https://github.com/chidori31/chidori31/blob/main/README.ru.md)

### [Runbend](https://github.com/chidori31/runbend) · Which CI job should you speed up?

On [one Vite run](https://github.com/vitejs/vite/actions/runs/52150544006), halving `Test serve` across six jobs would remove 172 seconds of work and save 51 seconds of waiting. Targeting two jobs instead could bring CI down to **4:00**. That is **85 seconds earlier** with 36 fewer job seconds cut.

[![Runbend compares a 5:25 finish after halving Test serve with a 4:00 plan for the same run.](docs/assets/runbend.png)](https://chidori31.github.io/runbend/#demo=vite&target=240&cap=50&a_step=Test+serve&a_cut=50)

[**Compare both plans**](https://chidori31.github.io/runbend/#demo=vite&target=240&cap=50&a_step=Test+serve&a_cut=50) · [Windows vs. macOS](https://chidori31.github.io/runbend/#demo=vite&job=161260266265&cut=50&a_job=161260266313&a_cut=50) · [Offline viewer and CLI](https://github.com/chidori31/runbend/releases/latest)

Would the result hold? In the [next 11 comparable Vite runs](https://chidori31.github.io/runbend/series/), halving the exact `Test serve` step would have saved 31–46 seconds on every run. [Compare your own public CI from one run link](https://chidori31.github.io/runbend/rank/) or [try three examples in a terminal](https://chidori31.github.io/chidori31/runbend/#cli).

[**What if the finish stays the same?**](https://chidori31.github.io/runbend/series/#work) On #34840, Windows still holds CI at 4:30. Cutting macOS by 105 seconds takes the sum of rounded job minutes from 23 to 21.

### More projects

| Project | What to try |
| --- | --- |
| [SyncGuard](https://github.com/chidori31/SyncGuard) | [Move a deadline from five minutes to six](https://chidori31.github.io/chidori31/syncguard/deadlines/) or [replay a 1C outage](https://chidori31.github.io/chidori31/syncguard/#checks-outage). |
| [Document Intelligence](https://github.com/chidori31/document-intelligence) | [Compare a contract and its annex](https://chidori31.github.io/chidori31/documents/#terms-conflict) and [open the printable report](https://chidori31.github.io/chidori31/assets/terms-conflict.html) showing where 10 and 15 working days appear. |
| [Buyer cabinet](https://github.com/chidori31/buyer-cabinet) | [Open the order](https://chidori31.github.io/buyer-cabinet/en/), search for `tee` and print the two matching rows. [Full sheet (PDF)](https://chidori31.github.io/buyer-cabinet/docs/quote-en.pdf) |
| [Training](https://github.com/chidori31/training-booking-system) | [Replay a PostgreSQL lock wait](https://chidori31.github.io/chidori31/training/clock/) or [cancel the only seat](https://chidori31.github.io/chidori31/training/#queue-promoted) and follow the waitlist. |
| [CampusOps](https://github.com/chidori31/campusops-infrastructure-lab) | [Replay a rejected PATCH](https://chidori31.github.io/chidori31/campusops/#patch-conflict) and check whether either field changed after HTTP 409. |
| [University News](https://github.com/chidori31/university-news-crossposter) | [Preview your draft](https://chidori31.github.io/university-news-crossposter/#en) for Telegram, MAX and VK. See what [one extra character](https://chidori31.github.io/chidori31/news/#draft-separate) does to a caption. |
| [VSM Training](https://github.com/chidori31/vsm-training-platform) | [Filter a training group](https://chidori31.github.io/chidori31/vsm/#roster-complete) to find which attempts an instructor can review. |

The CI replay is a projection based on recorded timings. All other examples use synthetic data. Select a result in the [gallery](https://chidori31.github.io/chidori31/) to copy its direct link or save a PNG.

### Community contributions

Three contributions have shipped in Runbend. [Hiue259](https://github.com/chidori31/runbend/pull/3) showed [how a 12-second cut beats a 40-second cut](https://github.com/chidori31/runbend/blob/main/docs/snapshot.md#compare-a-repeated-step-across-parallel-jobs). [ame-ml-ai](https://github.com/chidori31/runbend/pull/5) fixed a Firefox warning in the series viewer. [Debykyl88](https://github.com/chidori31/runbend/pull/7) fixed the advice shown when the cut limit is already 100%.

[Try a first contribution](https://github.com/chidori31/runbend/labels/good%20first%20issue). The [locked-job puzzle](https://github.com/chidori31/runbend/issues/8) uses a local four-job example. How can a job finish earlier if its duration cannot change?

A [proposed JSON export for SyncGuard](https://github.com/chidori31/SyncGuard/pull/2) preserves the difference between a healthy check (`"0.00"`) and an unavailable source (`null`). The reconciliation example uses synthetic data.

Found a case that a tool gets wrong? Open an issue in its repository with a small, anonymized example and the result you expected.
