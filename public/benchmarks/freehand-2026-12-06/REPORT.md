# Freehand benchmark results

This series began December 6, 2026. Freehand 0.1.3 used GPT-6 Astra at low reasoning effort for five fresh attempts on each landing-page task. The other agents’ measurements come from the linked September and October series.

## Results

| Task | Complete fixes | Median successful time | Mean tool calls | Mean input tokens | Mean output tokens | Median peak agent RSS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Async search | 5 / 5 | 19.8 s | 4.0 | 9,648 | 519 | 51.2 MiB |
| Pagination | 5 / 5 | 17.1 s | 3.0 | 5,722 | 488 | 51.0 MiB |
| Authorization and cache | 5 / 5 | 49.9 s | 5.4 | 22,979 | 1,882 | 51.4 MiB |
| BullMQ worker recovery | 5 / 5 | 195.1 s | 8.2 | 81,512 | 2,143 | 52.8 MiB |

## Method

Each attempt began in a fresh Git checkout and Freehand session with the original task prompt. The three small fixtures and their graders matched the archived file hashes. BullMQ used the recorded 6.3.8 revision, dependency lockfile, and regression fixture. All four tasks used their existing independent graders and repository tests. The agent had 600 seconds per small task and 1,800 seconds for BullMQ. Setup and post-run grading took place outside the timer.

Freehand ran headless through a ChatGPT subscription on an Apple M5 Pro with 24 GiB of memory, macOS 27.2, and Node 24.21.0. A local proxy restricted model traffic and the sandbox blocked the private graders. BullMQ used a local Redis instance. Agent runs were serial. BullMQ fixture preparation overlapped the early small-task runs. The October Handwork series used an M4 Pro, so local CPU and memory conditions differ.

A complete fix required a clean exit within budget, protected files intact, the existing tests passing, and every independent check passing. BullMQ grading rebuilt the submitted source in a fresh checkout. Time is the median for successful attempts. Tool calls and tokens are means over all attempts. Input includes cached tokens. Memory is the median sampled peak RSS of Freehand’s local harness process, excluding the shell commands it launched, tests, Redis, and hosted inference.

[Freehand source used for the run](https://github.com/microsoft/FreeHand/tree/608160a91accf4c7c445c4a6c0e793cf3388a59a) · [Handwork series](/benchmarks/handwork-2026-10-19/REPORT.md) · [Handwork cache rerun](/benchmarks/handwork-auth-cache-2026-10-19/REPORT.md) · [September comparison](/benchmarks/fair-comparison/REPORT.md) · [September BullMQ](/benchmarks/bullmq-recovery/REPORT.md) · [Claude Code](/benchmarks/claude-code/REPORT.md)

## Every scored attempt

| Task | Attempt | Complete fix | Checks | Existing tests | Time (s) | Tool calls | Input tokens | Output tokens | Peak agent RSS (MiB) |
| --- | ---: | --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| Async search | 1 | Yes | 9/9 | Pass | 19.463 | 4 | 10155 | 521 | 51.19 |
| Async search | 2 | Yes | 9/9 | Pass | 21.942 | 4 | 9326 | 528 | 51.16 |
| Async search | 3 | Yes | 9/9 | Pass | 21.442 | 4 | 9335 | 521 | 51.19 |
| Async search | 4 | Yes | 9/9 | Pass | 18.979 | 4 | 10180 | 502 | 51.12 |
| Async search | 5 | Yes | 9/9 | Pass | 19.759 | 4 | 9246 | 525 | 51.14 |
| Pagination | 1 | Yes | 9/9 | Pass | 17.012 | 3 | 5751 | 496 | 51.14 |
| Pagination | 2 | Yes | 9/9 | Pass | 17.469 | 3 | 5714 | 485 | 51.12 |
| Pagination | 3 | Yes | 9/9 | Pass | 16.799 | 3 | 5711 | 476 | 51.03 |
| Pagination | 4 | Yes | 9/9 | Pass | 17.063 | 3 | 5699 | 491 | 50.88 |
| Pagination | 5 | Yes | 9/9 | Pass | 17.226 | 3 | 5737 | 492 | 51.03 |
| Authorization and cache | 1 | Yes | 8/8 | Pass | 46.572 | 5 | 18873 | 1730 | 51.27 |
| Authorization and cache | 2 | Yes | 8/8 | Pass | 49.85 | 6 | 25869 | 1870 | 52.06 |
| Authorization and cache | 3 | Yes | 8/8 | Pass | 49.641 | 5 | 21518 | 1873 | 51.36 |
| Authorization and cache | 4 | Yes | 8/8 | Pass | 52.552 | 6 | 27972 | 1990 | 52.0 |
| Authorization and cache | 5 | Yes | 8/8 | Pass | 51.605 | 5 | 20661 | 1949 | 51.36 |
| BullMQ worker recovery | 1 | Yes | 10/10 | Pass | 195.096 | 8 | 74090 | 2128 | 52.09 |
| BullMQ worker recovery | 2 | Yes | 10/10 | Pass | 197.789 | 8 | 76969 | 2226 | 52.84 |
| BullMQ worker recovery | 3 | Yes | 10/10 | Pass | 193.614 | 8 | 87622 | 1939 | 53.08 |
| BullMQ worker recovery | 4 | Yes | 10/10 | Pass | 194.574 | 8 | 67165 | 2092 | 52.78 |
| BullMQ worker recovery | 5 | Yes | 10/10 | Pass | 204.124 | 9 | 101713 | 2332 | 52.91 |
