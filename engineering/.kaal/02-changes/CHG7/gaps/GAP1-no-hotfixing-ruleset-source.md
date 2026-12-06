---
id: GAP1
guid: c2784cf3-72cb-43d1-a46f-fb63606a8684
---

# GAP1 - There is no ruleset source for the hotfixing station

**Current (main):** `engineering/.kaal/config/rulesets/` holds only the tag ruleset. A hotfix has no stable branch and no queue.

**Target:** A ruleset source `00 - hotfixing` for exactly `refs/heads/hotfixing`: deletion, non_fast_forward, pull_request, merge_queue, no bypass, required checks that are job names of the CHG9 verb scheme.

A declaration only: no status and no Case pointer.
