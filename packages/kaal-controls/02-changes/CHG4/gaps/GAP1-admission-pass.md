---
id: GAP1
guid: 8dda2140-972f-4e9b-ae52-1c8454c366d3
targets: [7b3dfec1-4e9a-4db1-b0d8-07dc09d3e3e3]
---

# GAP1 - admission-pass

**Targets:** REQ1

**Current (main):** CONTROLS has no hotfix admission or exit check; Engineering's interim `hotfix-verify.mjs` judges the exit only, and not that the head list dropped the Case.

**Target:** Admission, PASS: the report is valid and complete, the known-red list at the head names at least one Case, and every listed Case is RED and executed. The Defect is shown, so a hotfix may enter.
