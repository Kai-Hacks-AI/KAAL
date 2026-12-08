---
id: GAP1
guid: c89c267f-d08e-402c-8384-6ecc738dd194
targets: [06eae667-b41a-4178-b6cd-20b782d6b21b]
---

# GAP1 - standard shipped

**Targets:** REQ1

**Current (main):** The package does not exist. Engineering holds the workflow standard only as its own CHG26 text and two Cases (TC46, TC47) inside `engineering/.kaal`; no shipped command or Skill carries it.

**Target:** The package ships the Engineering workflow standard as text for people and agents: row verbs `identify`, `prepare` and `verify`; fixed names for every row that may be required; every row states its decision or result in words and as JSON from one value; positive evidence only; `prepare` is the fail-fast gate every verify row waits for. The standard is shipped as a reference of the Skill and printed by `kaal-engineers standard`.
