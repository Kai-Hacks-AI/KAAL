---
id: GAP1
guid: 26057d71-7704-4c7e-812a-29eb2c33298a
targets: [f2f8cedd-4b41-4b9d-b458-18d4721d23c1, 87fb464c-b0e9-4bec-8393-e157366c4eb4]
---

# GAP1 - The Change has no record of its own

**Current (main):** the Change's id and guid sit in `plan.md`, which is also PLANS' file; there is no place for a release pointer.

**Target:** `change.md` holds the id, guid and an optional opaque `release`, and `plan.md` is the plan only.

**Blocked by:** nothing
