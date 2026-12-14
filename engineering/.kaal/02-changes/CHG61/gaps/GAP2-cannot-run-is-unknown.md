---
id: GAP2
guid: 35502bf9-e33a-43c1-9e75-157b760dc0b7
---

# GAP2 - a reader that cannot run is UNKNOWN in the pull request summary

**Current (main):** no row exists, so no summary can show anything.

**Target:** the marked step writes `hint: UNKNOWN (the reader could not run)` to the job summary, and exits 0, whenever the script cannot answer: the script file is missing, `bash` or `node` is missing, the script exits non-zero (a usage error included) or writes nothing. The summary never stays empty, an empty summary never reads as nothing to report, and a failure to execute never reads as green or as `nothing to check`. Kai: the PR summary must show UNKNOWN even when the script cannot execute.

A declaration only: no status and no Test Case pointer.
