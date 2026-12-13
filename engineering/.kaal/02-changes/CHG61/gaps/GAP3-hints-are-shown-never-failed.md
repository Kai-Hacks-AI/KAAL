---
id: GAP3
guid: 4c4315ce-916c-4d02-bcfe-cc32689bff43
---

# GAP3 - the hints reach the summary unchanged and an outdated dependency never fails the row

**Current (main):** nothing shows dependency hints to the author of a pull request.

**Target:** every line `outdated-hint.sh` prints reaches the job summary and the log verbatim and in order, and the step exits 0 when the script exits 0, including when it names outdated dependencies and outdated action pins. Outdated is information, not invalid (CHG58, Kai): the row never fails on it and has no outcome other than what the script printed.

A declaration only: no status and no Test Case pointer.
