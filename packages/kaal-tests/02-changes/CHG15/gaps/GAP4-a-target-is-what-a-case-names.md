---
id: GAP4
guid: 974f75cb-a35c-4ae1-bd2b-b63fd97d024c
kind: gap
targets: [7ebd3aca-3b9c-459c-8f73-6c20de22b5a9]
---

# GAP4 - a target is what a Case names

**Targets:** REQ25

**Current (main):** Any file with an `id` or `guid` is treated as a target, so a PLAN that names a Case is flagged.

**Target:** An object is a target only because a Case names it; the scan reports no finding about an object merely because it carries an identity.
