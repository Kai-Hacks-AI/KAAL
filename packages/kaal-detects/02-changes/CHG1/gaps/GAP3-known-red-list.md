---
id: GAP3
guid: dd54de52-bdd2-4569-b80d-b290ceba2255
targets: [9eb63b23-7d47-4b05-ac2f-273b7fca0736]
---

# GAP3 - known-red list

**Targets:** REQ3

**Current (main):** The package does not exist. The training Defects (draft PRs #4144 BUG2, #4145 BUG1) are plain files in `engineering/.kaal/15-defects/` in an interim format that nothing reads; legacy `kaal-defect` is prior art, not a requirement.

**Target:** The known-red list is `known-red.json` beside the record: `{ "defect": <guid>, "cases": [<Case guid>] }`. A Case on the list is RED on the consumer's base (the line the Defect is closed against) on purpose while the Defect is open. The library reads it with `readKnownRed(text)`, which returns `undefined` for any other shape. It exposes the list and nothing about whether it may change: the ratchet (entries only removed) is judged by CONTROLS from two lists, never by DETECTS.
