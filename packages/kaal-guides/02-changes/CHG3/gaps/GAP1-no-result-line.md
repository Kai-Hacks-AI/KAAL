---
id: GAP1
guid: e5885418-5f78-4208-b87d-fcf326463e9d
targets: [2fcb22bd-fdcc-4a6c-871e-438fc318a4d5]
---

# GAP1 - verify prints no result line and uses exit 2 for errors

`verify` inherits the upstream validator output, prints no `kaal-shares/result@1` line, and reports misuse or a missing validator with exit 2, which the contract reserves for UNKNOWN; errors are an ERROR execution with exit 3.
