---
id: GAP4
guid: d768429f-43c1-4ffd-9b6a-a12989b7f339
targets: [a15d395c-6df6-47a7-8026-bdb4ba006912]
---

# GAP4 - declared elements

**Targets:** REQ4

**Current (main):** The package does not exist. The training Defects (draft PRs #4144 BUG2, #4145 BUG1) are plain files in `engineering/.kaal/15-defects/` in an interim format that nothing reads; legacy `kaal-defect` is prior art, not a requirement.

**Target:** `declares` may name Cases and root files as well as package files (for example a Case that pins the vulnerable version, or `package-lock.json`). An entry names the smallest element that must change: a path, or `path#element` for an inner element (for example `packages/kaal-hosting/package.json#dependencies.cross-spawn`), never a whole file where an inner element can be named. Each entry is one explicit path: a wildcard, an absolute path or a path leaving the repository makes the record non-conforming. Declared elements are the only things a hotfix for the Defect may change; DETECTS lists them and never judges scope.
