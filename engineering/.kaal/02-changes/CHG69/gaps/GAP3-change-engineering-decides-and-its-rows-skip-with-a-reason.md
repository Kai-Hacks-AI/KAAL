---
id: GAP3
guid: 708f6f6a-2951-4bf6-9125-a4a20a8938ab
---

# GAP3 - change engineering decides, and its rows skip with a reason

**Current (main):** the decision is the job `identify engineering impact` and the active Change is the job `active engineering change`; `proto engineering` holds nothing.

**Target:** `change engineering` runs the decision and the identification of the active Change as steps and exposes the same outputs (`changed`, `judge`, `change_runs`); its rows `prepare engineering` and `verify engineering change` `need` it and run only when its outputs say so, each skipped row naming its reason in the decision. The jobs `identify engineering impact`, `active engineering change` and `proto engineering` no longer exist.

A declaration only: no status and no Test Case pointer.
