---
id: GAP5
guid: 7b14137a-4eb3-4ae9-ba09-51601e5f37ff
targets: [4a2c8202-2148-4e9e-9afc-8d88b66d8706]
---

# GAP5 - verify self

**Targets:** REQ5

**Current (main):** The package does not exist. Engineering holds the workflow standard only as its own CHG26 text and two Cases (TC46, TC47) inside `engineering/.kaal`; no shipped command or Skill carries it.

**Target:** `kaal-engineers verify self` checks the installed package (the command answers, the standard text and the Skill are shipped) and returns a SHARES result like every KAAL package.
