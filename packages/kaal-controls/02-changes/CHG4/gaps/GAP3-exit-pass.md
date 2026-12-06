---
id: GAP3
guid: 8ac44974-67a6-4130-b91c-2eb98220af6a
targets: [2d3f9a92-dfb6-4f62-b8a5-28c61d6ab2c3]
---

# GAP3 - exit-pass

**Targets:** REQ3

**Current (main):** CONTROLS has no hotfix admission or exit check; Engineering's interim `hotfix-verify.mjs` judges the exit only, and not that the head list dropped the Case.

**Target:** Exit, PASS: the report is valid and complete, every Case that the base list names is GREEN and executed, and the head list no longer names any of them. The Defect is closed, so the fix may leave.
