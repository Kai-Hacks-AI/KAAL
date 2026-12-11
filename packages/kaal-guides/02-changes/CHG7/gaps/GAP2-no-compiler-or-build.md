---
id: GAP2
guid: b57ad6b5-1da2-4a7e-9b70-f4827314956f
targets: [ea8f0edf-fc73-4388-96b1-048ac0ef5f03]
---

# GAP2 - GUIDES has no locked compiler and no build script

**Current:** the package has no compiler of its own and no `build` script, so a checkout of GUIDES alone cannot build itself.

**Target:** the lock pins the `typescript` and `@types/node` that `devDependencies` declare with exact versions (the versions PACKAGES pins), and the `build` script compiles `13-source` into `dist`. This follows CHG5, which gives GUIDES its TypeScript.
