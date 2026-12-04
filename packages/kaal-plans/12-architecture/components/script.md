---
id: script
guid: 0b8ad50a-98ce-478a-b92b-d7725be7f0f8
---

The script `kaal-plans ready <change-dir> --results <results.json>`: reads the plan, checks its structure, looks up each block's Case outcome in the results and gives a readiness verdict (ready or not ready) with the reasons; UNKNOWN is never ready; exit 0 ready, 1 not ready, 2 tool failure; no status written.

**Places:** REQ4
