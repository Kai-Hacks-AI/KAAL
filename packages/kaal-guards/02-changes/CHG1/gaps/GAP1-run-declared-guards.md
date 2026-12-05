---
id: GAP1
guid: e038a7b1-1929-4fc9-88c7-56aa001ea183
targets: [9c801e33-1d2e-4f5a-9885-544cbbf7d50d]
---

# GAP1 - declared guards run where declared

**Targets:** REQ1

**Current (main):** No `kaal-guards` package exists. The legacy `kaal-guard` reads `.kaal/config/guard/<name>.md`, not `guards.json`.

**Target:** `kaal-guards protect <subject>` exercises every safeguard assigned to that subject in a `guards.json` in the scanned tree, each from the folder that declares it. The report names the subject, and for each safeguard its folder, name and command, and lists the subjects the tree declares as facts, so a consumer can see which safeguards protect an operation.