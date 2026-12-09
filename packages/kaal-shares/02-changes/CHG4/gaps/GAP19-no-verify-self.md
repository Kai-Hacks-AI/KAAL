---
id: GAP19
guid: 26b9e928-1448-4a14-9c81-3e213ece4c06
targets: [6782f30b-7568-4ec5-acc4-c2e2e787ed33]
---

# GAP19 - SHARES cannot test itself from its deployed Skill

**Targets:** REQ18

**Current (main):** nothing tells a consumer or an agent whether the deployed SHARES is operational. REQ16 states the shared interface but SHARES does not implement it for itself.

**Target:** `kaal-shares verify self` runs the shipped self-check Cases and reports one result, as REQ18 states.
