---
id: GAP5
guid: 7d78ff4d-e5dd-46b5-9573-ead0cb4d1a54
targets: [455f592b-1263-4332-a07f-b91b5ec8a087]
---

# GAP5 - task and arm ids need not be unique or non-empty

Two tasks that share an id (or two arms that share one) are read as one cell, so the run's counts are checked against one grading counted twice. A blank id names no cell at all. `verify eval` passes such a folder when it should fail it.
