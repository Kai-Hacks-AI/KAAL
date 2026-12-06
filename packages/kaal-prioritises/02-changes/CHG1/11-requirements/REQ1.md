---
id: REQ1
guid: 99547215-8bcf-486f-89a0-8b6717f9604b
---

A higher-plan block names the guid of a block or Case of a package's Release Plan, that guid must resolve to an existing release block or Case (containing a GUID is not enough), and the block states no need text of its own about it. `kaal-prioritises check <plan-dir> --plans <plans-dir>` reads the plan's block files and resolves each reference against the Release Plans in `<plans-dir>`. It exits 0 (PASS) when every block points at a resolving target, 1 (FAIL) when a reference is dangling or a block carries a `need` that copies the text of the block it points at, and 3 (ERROR) when a directory cannot be read. A higher-plan block holds no status.

**Verified by:** the built `kaal-prioritises check` on a pointing, a copying and a dangling fixture (`TC590`).
