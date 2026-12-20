---
id: BLK2
guid: 6b0e4d1a-93c7-4f58-a2e6-1d7c8b5f3a94
---

# BLK2 - the consumer's AGENTS.md has a package convention

**Need:** The package standard states where the consumer's `AGENTS.md` originates in source, distinct from the development `AGENTS.md` at the repository root, and how the build places it in the delivered package as a sibling of `skills/`.

**Why:** The development file and the delivered file have different readers. Copying the root file through contradicts that, and PLANS adopts the convention once it exists and does not invent one.

**From:** PACKAGES
