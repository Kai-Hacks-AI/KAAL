---
id: GAP1
guid: 8916714f-9d97-4dd2-beea-2978e18f68b4
targets: [df618bcb-f153-4243-b0c3-7ff3fc7a3b5d]
---

# GAP1 - HOSTS cannot build itself

**Current:** The package has no lock file, no compiler of its own and no `build` script.

**Target:** `package-lock.json` exists and pins the `typescript` and `@types/node` that `devDependencies` declare with exact versions, and the `build` script compiles `13-source` into `dist`.

A declaration only: no status and no Case pointer.
