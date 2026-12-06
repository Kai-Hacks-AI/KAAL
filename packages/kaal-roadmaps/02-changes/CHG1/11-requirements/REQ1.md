---
id: REQ1
guid: 99547215-8bcf-486f-89a0-8b6717f9604b
---

A roadmap block names the guid of a block or Case of a package's release plan and states no need text of its own about it. `kaal-roadmaps check <roadmap-dir>` reads the roadmap's block files and exits 0 (PASS) when every block points, 1 (FAIL) when a block carries a `need` that copies the text of a block it points at, and 3 (ERROR) when the directory cannot be read. A roadmap block holds no status.

**Verified by:** the built `kaal-roadmaps check` on a pointing and a copying fixture (`TC590`).
