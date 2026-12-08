---
id: GAP3
guid: d7decb91-4c94-4ef9-9f41-72ac7f272cb8
targets: []
---

# GAP3 - SHARES is bundled, not a normal dependency

**Current:** `package.json` lists `@kaihacksai/kaal-shares` in `bundleDependencies`, the interim decision of 2026-12-05.

**Target:** SHARES is a normal dependency (Kai, 2026-12-07): `bundleDependencies` is gone. Blocked by CHG9 BLK3 (SHARES rc.0 on npmjs).

A declaration only: no status and no Case pointer. (It targets no requirement: it is a property of the package a release needs, stated by CHG9 BLK7.)
