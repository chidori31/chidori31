## Developer tools & data checks

I build tools in Python and TypeScript for tracing slow CI runs, missing orders and conflicting documents.

[**Try six examples in your browser →**](https://chidori31.github.io/chidori31/) · [How the examples work](https://github.com/chidori31/chidori31/blob/main/EXAMPLES.md) · [По-русски](https://github.com/chidori31/chidori31/blob/main/README.ru.md)

### [Runbend](https://github.com/chidori31/runbend) · Which CI job should you speed up?

On [one Vite run](https://github.com/vitejs/vite/actions/runs/52150544006), halving `Test serve` across six jobs would remove **172 seconds of work** and save **51 seconds of waiting**. The jobs overlap. Try changing the Windows job alone and watch what happens to the finish time.

[![Runbend projects a change from 6m 16s to 5m 25s when Test serve is halved across six parallel jobs.](docs/assets/runbend.png)](https://chidori31.github.io/runbend/#demo=vite&step=Test+serve&cut=50)

[Replay this run](https://chidori31.github.io/runbend/#demo=vite&step=Test+serve&cut=50) · [Try Windows alone](https://chidori31.github.io/runbend/#demo=vite&job=161260266313&cut=50) · [Use the CLI](https://github.com/chidori31/runbend/blob/main/docs/cli.md)

### More projects

| Project | What to try |
| --- | --- |
| [SyncGuard](https://github.com/chidori31/SyncGuard) | [Replay a 1C outage](https://chidori31.github.io/chidori31/#checks-outage) and see why two Bitrix24 incidents stay open. |
| [Document Intelligence](https://github.com/chidori31/document-intelligence) | [Compare a contract and its annex](https://chidori31.github.io/chidori31/#terms-conflict) and trace 10 vs. 15 working days back to the source lines. |
| [Buyer cabinet](https://github.com/chidori31/buyer-cabinet) | [Open the order](https://chidori31.github.io/buyer-cabinet/), search for `тройник` and export just those two rows as CSV. |
| [Training](https://github.com/chidori31/training-booking-system) | [Cancel the only seat](https://chidori31.github.io/chidori31/#queue-promoted) and check who gets it when three people sign up. |
| [CampusOps](https://github.com/chidori31/campusops-infrastructure-lab) | [Replay a rejected PATCH](https://chidori31.github.io/chidori31/#patch-conflict) and check whether either field changed after HTTP 409. |

The CI replay is a projection based on recorded timings. All other examples use synthetic data.

Found a case that a tool gets wrong? Open an issue in its repository with a small, anonymized example and the result you expected.
