---
id: GAP1
guid: e763343c-c15d-43cd-91f1-a0baed51ac1f
targets: [cc67735a-e066-4189-bc93-f1d514364c86]
---

# GAP1 - evals are not checked

`verify` does not read `evals/evals.json`: a malformed file, an empty list or an eval naming a file that does not exist still passes.
