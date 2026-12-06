---
id: GAP4
guid: 21cd4e4a-9740-4b1a-bcda-db66d582ee2a
targets: [bcf9a935-bc3b-4b88-bc94-7fd2e28d4c38]
---

# GAP4 - exit-fail

**Targets:** REQ4

**Current (main):** CONTROLS has no hotfix admission or exit check; Engineering's interim `hotfix-verify.mjs` judges the exit only, and not that the head list dropped the Case.

**Target:** Exit, FAIL: a listed Case that is RED and executed (finding `still-red`). A failure established by itself is not masked by an unrelated UNKNOWN Case or an incomplete run.
