# C237 ACT: retrospective (4L)

Written by the agent that carried the Change.

## Liked

- Hosting supplies facts and one write; every judgment stays outward. No call reads a verdict, a `control` word or a Release name, and a log is returned as data, so Release and Controls keep the SOAK interpretation.
- What could not be read is never an empty answer: `unknown` when nothing was read, `partial` with the cause when a cap or a later failure cut the history, and a per-job `read` of `expired`, `unreadable` or `too-large`. An oversized log is dropped, never cut.
- `upsertReportIssue` keeps one issue and nothing else. It never closes, comments on, deletes or labels, and it never repeats a write that could have landed once.
- The three Cases ran against a fake `gh` and went from the PLAN drafts to delivered Cases with no assertion change.

## Learned

- The PLAN promised more than the transport can give. The call counter wraps `fetch` for an App authority and `gh` returns text only, so counting and `classifyPlatformFailure` were not possible through the injected `gh`. It was found while writing the DO and raised in the DO text; the CPO asked for a PLAN amendment first (#3399), and the DO was held until it merged. Check a PLAN's promises against the seam they rely on before the PLAN is approved.
- A field the PLAN did not name (`absent`) is a Case the PLAN did not have. It was removed rather than amended in; a missing requested job is simply not returned.
- A push of DO content onto a branch with an open ACT carried main commits and failed the Branching control (C219); each PLAN, amendment, DO and ACT now has a branch cut from its collector.
- The Branching check of a fresh push first shows cancelled sub-jobs of a superseded run. The newer run is the one to read.

## Lacked

- Evidence from the real platform. The Cases use a fake `gh`. That GitHub answers the job-log read and the filtered run list with `actions: read` is seen only on the first live nightly run.
- A consumer. Nothing calls the three calls yet, and the `soak-report` label does not exist.
- Local verification on Node 24: the installed-package release checks needed it and the sandbox had Node 22, so CI was the check.

## Longed For

- `readRunChecks`, a check-run summary instead of a log, after Controls' record shape and Release's WIRE, as a replacement for the log route without changing the composition.
- An `onCall` seam on the `gh` transport shared with `readPullRequests`, so that calls made through `gh` can be counted when a consumer needs a budget figure.

## Follow-ups

- Release creates the label `soak-report` once, by hand, with Kai's go, and adds `actions: read` and `issues: write` to its job.
- The first live run verifies the job-log read with `actions: read`; if it answers `unreadable`, Release asks for the check-run route.
- Counting `gh` calls is its own Hosting Change, raised when a consumer needs it.
- A caller treats a requested job that is not in the answer as not observed, never as passed.
- No WIRE, workflow, permission, flag, schedule, App ability, key or publication is authorized by this Change.
