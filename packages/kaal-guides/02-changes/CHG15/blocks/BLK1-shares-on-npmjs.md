---
id: BLK1
guid: cafcff1a-1f2a-48e5-b995-ce32aa326172
need: The published SHARES resolves from npmjs at the version GUIDES will depend on
role: SHARES
---

# BLK1 - SHARES resolves from npmjs

GUIDES uses the published SHARES. The Case reads two supplied facts and launches neither: the registry packument of `@kaihacksai/kaal-shares`, and the lockfile that a clean `npm install @kaihacksai/kaal-shares@0.0.1-rc.0 --package-lock-only` writes in an empty folder (`KAAL_REGISTRY_PACKUMENT`, `KAAL_REGISTRY_RESOLUTION`). The version must be in the packument, and the clean resolution must come from `registry.npmjs.org` with the integrity the packument publishes, so the dependency is proven by an actual resolution and not only by a listing. Missing evidence is UNKNOWN.
