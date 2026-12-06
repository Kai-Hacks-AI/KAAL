---
id: REQ4
guid: a15d395c-6df6-47a7-8026-bdb4ba006912
---

`declares` may name Cases and root files as well as package files (for example a Case that pins the vulnerable version, or `package-lock.json`). An entry names the smallest element that must change: a path, or `path#element` for an inner element (for example `packages/kaal-hosting/package.json#dependencies.cross-spawn`), never a whole file where an inner element can be named. Each entry is one explicit path: a wildcard, an absolute path or a path leaving the repository makes the record non-conforming. Declared elements are the only things a hotfix for the Defect may change; DETECTS lists them and never judges scope.

**Verified by:** records with Case paths, root files, wildcards and escaping paths (`test-cases/REQ4.test.ts`).
