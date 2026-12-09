---
id: GAP1
guid: f44869de-cdb2-4ead-b455-d5e7a66b63f0
targets: [8571fdfb-fcbd-4753-b721-667bd495e173]
---

# GAP1 - verify skill does not read the place

**Current:** `verify skill` judges only the general rules, so a Skill nested at `.agents/skills/group/demo` passes, though no agent would find it there.

**Target:** in `.kaal`, `.claude` and `.agents` the Skill is exactly `<place>/skills/<name>`; otherwise it fails with `PLACE_LAYOUT`.
