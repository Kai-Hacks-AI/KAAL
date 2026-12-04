---
id: G4
guid: 8f6d0343-3fbb-4603-ba80-2d5ba49ffad8
case: [a323d444-a888-47f7-89ad-25722f0eee40]
---

# G4 - no change-container reference

**Serves:** REQ1, REQ4

**Current (main):** `13-source/skill/references/change.md` does not exist, so no other capability can find where a Change lives or how it is identified.

**Target:** `change.md` exists and its frontmatter declares `change-container`.

**RED Cases (turn GREEN when closed):** [K4](../../../11-requirements/test-cases/K4.test.ts).

**Case lives in:** `11-requirements/test-cases/` (tests the target, outlives the Change)

**Blocked by:** nothing
