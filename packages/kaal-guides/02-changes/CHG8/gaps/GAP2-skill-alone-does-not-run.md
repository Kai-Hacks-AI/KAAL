---
id: GAP2
guid: b2daf260-13a2-473d-a32a-a3d4d3586634
targets: [056129f5-2823-4255-9f81-c86e401e4774]
---

# GAP2 - the Skill folder alone does not run

**Current:** the command imports `@kaihacksai/kaal-shares`, which it finds only in the package's `node_modules`. A copy of `skills/kaal-guides` placed on its own (for example in `.agents/skills/kaal-guides`) stops with a module-not-found error before it can print anything.

**Target:** the deployed Skill folder carries what it needs, so the command and its self-check run on a copy of the folder alone. How the build places the pinned SHARES inside the Skill is the DO's choice.
