---
id: REQ1
guid: 99547215-8bcf-486f-89a0-8b6717f9604b
---

A roadmap block names the guid of a block or Case of a package's release plan, that guid must resolve to an existing release block or Case (containing a GUID is not enough), and the block states no need text of its own about it. `kaal-roadmaps check <roadmap-dir> --plans <plans-dir>` reads the roadmap's block files and resolves each reference against the release plans in `<plans-dir>`. It exits 0 (PASS) when every block points at a resolving target, 1 (FAIL) when a reference is dangling or a block carries a `need` that copies the text of the block it points at, and 3 (ERROR) when a directory cannot be read. A roadmap block holds no status.

**Verified by:** the built `kaal-roadmaps check` on a pointing, a copying and a dangling fixture (`TC590`).
