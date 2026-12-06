---
id: GAP6
guid: d8dff31f-8dbb-45fb-b8bd-992a75634061
targets: [31dcb3aa-0530-4f1d-8aef-b5526d4d8e41]
---

# GAP6 - contract

**Targets:** REQ6

**Current (main):** CONTROLS has no hotfix admission or exit check; Engineering's interim `hotfix-verify.mjs` judges the exit only, and not that the head list dropped the Case.

**Target:** The result is SHARES's `kaal-shares/result@1`, restated nowhere, with the evidence in the opaque `detail` (`stage`, `cases`, `findings`). The check judges one Defect from the files it is given: it imports no TESTS or DETECTS code and starts no Git, GitHub or OS command, and it does not tell a flow-down of main from a hotfix admission (the consumer does, before it runs the check).
