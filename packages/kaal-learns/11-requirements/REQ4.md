---
id: REQ4
guid: 00937617-c7ee-434e-9991-1f8ea511f75c
---

The check reports facts and never a verdict. A package with no learnings reports `records: 0` and the fact `no-learnings`: that is a fact, not GREEN, RED or UNKNOWN. What the facts mean, and whether they pass, is judged by CONTROLS, which may read them together with the Observer's evidence. The check exits 0 when it reported and 2 on a tool failure.

**Met when:** a package without `20-learnings` reports `no-learnings` with zero records and the report holds no verdict field.
