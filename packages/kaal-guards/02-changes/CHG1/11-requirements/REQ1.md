---
id: REQ1
guid: d797e343-49b1-403f-aac0-20d66327f8b5
---

The register is declared as files. A folder declares protection points in `guards.json`: each has an id unique in the tree, the subject it protects, where it applies (a consumer-chosen description of the boundary), its checks (each with a consumer-chosen id, a declared kind label and an opaque reference) and whether it is declared active. GUARDS reads these declarations and runs nothing. A file that cannot be read or is invalid, and a duplicate id, are reported as such and never silently skipped.

**Verified by:** Fixture trees with valid, invalid and duplicate declarations: the register lists each declared point once and names every file it could not use.
