---
id: GAP2
guid: 510d9d92-c6db-4ce2-94fc-0ed2ae92eee8
targets: [455f592b-1263-4332-a07f-b91b5ec8a087]
---

# GAP2 - `verify eval` judges every run folder

Each run folder under `runs/` is judged against the one definition. When the definition changes, an earlier run made under the old one is judged against the new one, and keeps the eval UNKNOWN or FAIL even when a later run is complete.
