---
id: GAP1
guid: ee524597-9875-46b7-952d-0a4347108564
targets: [8addd562-64c4-4fe8-9a9c-bd57f50478a8]
---

# GAP1 - SHARES is vendored and bundled although it is published

**Current:** `@kaihacksai/kaal-shares@0.0.1-rc.0` is on npmjs, yet the manifest names it by plain version and bundles it from `vendor/kaihacksai-kaal-shares-0.0.1-rc.0.tgz` (`bundleDependencies`, `file:` in the lock), as `14-operations/shares-dependency.md` described for the time before publication.

**Target:** [REQ35](../../../11-requirements/req35.md). The lock resolves SHARES from the registry; no vendored tarball, no `file:`, not in `bundleDependencies`.
