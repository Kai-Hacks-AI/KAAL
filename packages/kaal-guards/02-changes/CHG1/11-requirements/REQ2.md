---
id: REQ2
guid: 08dc6eee-32f5-4c47-aa7d-1dae65c43cbc
---

`kaal-guards register [--subject <s>] [--at <where>]` answers, for each protection point, where it applies, what it protects, which checks it uses and whether it is declared active, as facts in the SHARES result's `detail`, in a stable order. It never judges and carries no classification of controls.

**Verified by:** A fixture tree: the register output lists the four answers per point, filters by subject and by boundary, and has no verdict or classification field.
