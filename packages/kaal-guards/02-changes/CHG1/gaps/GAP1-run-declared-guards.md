---
id: GAP1
guid: e038a7b1-1929-4fc9-88c7-56aa001ea183
targets: [9c801e33-1d2e-4f5a-9885-544cbbf7d50d]
---

# GAP1 - declared guards run where declared

**Targets:** REQ1

**Current (main):** No `kaal-guards` package exists. The legacy `kaal-guard` reads `.kaal/config/guard/<name>.md`, not `guards.json`.

**Target:** Every guard declared in a `guards.json` in the scanned tree runs from the folder that declares it, and the report names each by folder, name and command.
