# C237 baseline

The baseline is `main` at fb1014a1.

- Hosting reads pull requests, reviews, checks, branches and revisions, and writes checks, reviews, auto-merge and pull requests, behind the three App grants (`APP_ROLES`: approver, inspector, dispatcher). No role holds an ability to read workflow runs or jobs or to write an issue.
- `readPullRequests` shows the other route: the caller's own `gh` is injected (`Gh`, `caller`, `classify`, `defaultGh`), Hosting holds no credential, a failure in transit is repeated three times, and a missing fact is `unknown(reason)`, never a zero. `classifyPlatformFailure` (C210) and the call counter (C211) exist.
- Nothing reads `actions/workflows/<w>/runs`, `actions/runs/<id>/jobs` or `actions/jobs/<id>/logs`, and nothing writes `issues`.
- Release has no nightly report. A control's verdict and `applied` are not in the run list; they are in the control's record in its job log (for CTL37 and CTL39 a line of PASS, preventive, applied). A check-run summary for it is a later, separate Controls Change and Release WIRE.
