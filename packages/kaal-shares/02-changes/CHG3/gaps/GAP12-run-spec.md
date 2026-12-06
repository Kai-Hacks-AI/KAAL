---
id: GAP12
guid: 0ce400b6-87dd-4dd7-8f81-f46adf6f3a26
targets: [ac37a07e-8492-4ec8-a9db-1164caab7141]
---

# GAP12 - no run spec with an allow-list

**Targets:** REQ11

**Current (main):** No record says which packed tarballs an external run may install and run, so a run could discover and run legacy or unpinned packages.

**Target:** a run spec in the repository names the allow-list (name, version, digest) and the scope rules, as REQ11 states.
