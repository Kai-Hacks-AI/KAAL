---
id: GAP2
guid: 09f692f6-7388-419a-8a0c-4444144d8b8f
---

# GAP2 - the Dependabot source states its settings

**Current (main):** nothing states how updates are made.

**Target:** the npm update uses `versioning-strategy: increase` (the pins and the lockfile move together; the packages pin their direct dependencies exactly, so `lockfile-only` would find nothing), runs weekly, ignores `@kaihacksai/kaal-*` (vendored tarballs or not yet on npmjs: their versions are a release decision) and groups its pull requests.

A declaration only: no status and no Test Case pointer.
