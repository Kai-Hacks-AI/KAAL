---
id: GAP2
guid: c7670948-b224-4c26-a728-6be141807961
targets: [0e603435-9e31-4ee3-8be1-b9b3ab42c0cb]
---

# GAP2 - A bundled dependency of a single-Skill package travels inside the Skill

**Current:** A dependency a package bundles is placed at the package level (`node_modules/`), outside the Skill. A Skill copied alone cannot resolve it.

**Target:** For a package that delivers a single Skill, a declared bundled dependency is placed inside the Skill (`skills/<name>/node_modules/`). The receipt and Pack carry it, nothing of it stays at the package level, and the Skill folder copied alone runs and resolves it.

A declaration only: no status and no Case pointer.
