---
id: GAP3
guid: 8ac44974-67a6-4130-b91c-2eb98220af6a
targets: [2d3f9a92-dfb6-4f62-b8a5-28c61d6ab2c3]
---

# GAP3 - exit-pass

**Targets:** REQ3

**Current (main):** CONTROLS has no hotfix admission or exit check; Engineering's interim `hotfix-verify.mjs` judges the exit only,.

**Target:** Exit, PASS: the report is valid and complete, and every Case that the rule names is GREEN and executed. The Defect is closed, so the fix may leave. The same Cases are named at both stages: the consumer identifies them (the Cases that verify the Defect) and CONTROLS only judges them.
