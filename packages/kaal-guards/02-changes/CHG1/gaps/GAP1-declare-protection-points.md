---
id: GAP1
guid: 15cef8d7-efa0-4ef6-b1e2-f54b7103295c
targets: [d797e343-49b1-403f-aac0-20d66327f8b5]
---

# GAP1 - declare protection points

**Targets:** REQ1

**Current (main):** No `kaal-guards` package exists. The legacy `kaal-guard` enforces through its own configuration and cannot answer these questions from files.

**Target:** The register is declared as files. A folder declares protection points in `guards.json`: each has an id unique in the tree, the subject it protects, where it applies (a consumer-chosen description of the boundary), its checks (each with a consumer-chosen id, a declared kind label and an opaque reference) and whether it is declared active. GUARDS reads these declarations and runs nothing. A file that cannot be read or is invalid, and a duplicate id, are reported as such and never silently skipped.
