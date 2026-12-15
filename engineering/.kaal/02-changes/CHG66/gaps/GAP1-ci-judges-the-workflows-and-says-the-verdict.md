---
id: GAP1
guid: ef311606-a3a6-4d41-9966-0eabb1efb239
---

# GAP1 - a row of Engineering judges the workflows in CI and states the verdict, blocking nothing

**Current (main):** nobody runs the workflow judge in CI. `kaal-engineering.yml` is source only, and it has no row that judges the workflows.

**Target:** `kaal-engineering.yml` has a row `verify engineering workflows` that runs the judge and the standard of main over the delivery's checkout as data (no step of a judged workflow runs, no secret, no write permission) and states the judge's verdict from one value as a job summary and as a JSON `result`: the outcome the judge printed (PASS, FAIL or UNKNOWN), the counts, the open findings, the revision judged and the revision of the judge. The row is detective: it succeeds when the judge ran and its verdict was reported, whatever the verdict, and fails only when it could not run or could not report (ERROR: no judge, no verdict, or a verdict that disagrees with the exit status of the judge). It is never required.
A declaration only: no status and no Test Case pointer.

