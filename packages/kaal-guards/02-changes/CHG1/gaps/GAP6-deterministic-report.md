---
id: GAP6
guid: af2d4675-6bf5-4b96-8c44-13eec947530e
targets: [b6ca128f-44c4-4fb3-af9d-6f99c6167458]
---

# GAP6 - the report is deterministic

**Targets:** REQ6

**Current (main):** No `kaal-guards` package exists. The legacy `kaal-guard` reads `.kaal/config/guard/<name>.md`, not `guards.json`.

**Target:** The report is deterministic: with the same tree, subject, inputs and safeguard outputs, the complete report is identical, in the same order, apart from timing facts, whatever order the files were created in.
