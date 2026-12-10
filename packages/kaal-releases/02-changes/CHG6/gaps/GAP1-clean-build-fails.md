---
id: GAP1
guid: bec8f937-51c4-4300-a078-fdc17c73e803
targets: [a32407ec-1a52-432a-baa1-2229d7d5daa5]
---

# GAP1 - kaal-releases does not build in a clean checkout

**Current:** `npm ci --ignore-scripts && npm run build` exits 2 (missing type declarations and toolchain, one unreachable-end error).

**Target:** REQ6: in a clean checkout the same commands exit 0 and produce the built command and the built Skill.

A declaration only: no status and no Case pointer.
