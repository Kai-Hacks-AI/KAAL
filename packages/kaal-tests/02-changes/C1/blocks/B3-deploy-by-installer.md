---
id: B3
guid: 8f9dcc2b-bee3-407d-9b66-80fd85f4b8fd
from: Installer
---

# B3 - deploy by installer

**Need:** Deployment into a consumer by an Installer, covering init and the pointer from the agent's instructions to the skill.

**Why:** kaal-tests ships a skill; placing it where an agent finds it is not its job.

**The need, stated precisely:** For any package that ships a skill, a consumer gets the skill deployed and reachable from its agent instructions by generic installer code that is specific to no package. The supplier shows it on its own fixture, not on kaal-tests.

A block only declares the need. It carries no status and no evidence: a Case that `verifies` this guid provides the evidence (found by the reverse lookup, never named here), and whether the need is open is derived from that Case's outcome. kaal-tests names no solution and no owner.
