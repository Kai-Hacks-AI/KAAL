---
id: GAP1
guid: a7224935-0efe-4ef4-9731-4f6dffff595c
---

# GAP1 - a failed registry read is stated and blocks

**Current (main):** the preflight ends the registry read with `|| true`. A failing reader writes no observation, so staging is blocked as UNKNOWN, but nothing says that the reader failed or with what status.

**Target:** the preflight keeps the status of the reader (`|| read_status=$?`), removes any observation file when that status is not 0, and states it in the UNKNOWN reason and in the job summary ("the registry reader exited <status>"). The step still exits 1 (BLOCKED) and still stages nothing. A reader that works still reads as today.

No line of the workflow ends a statement or a runner with `|| true`: every `|| true` that remains ends a `jq` extraction.
