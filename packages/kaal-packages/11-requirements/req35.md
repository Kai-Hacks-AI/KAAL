---
id: REQ35
guid: 8addd562-64c4-4fe8-9a9c-bd57f50478a8
---

# REQ35 - PACKAGES consumes its KAAL libraries as published dependencies

PACKAGES consumes the KAAL libraries it uses, `@kaihacksai/kaal-shares` and `@kaihacksai/kaal-hosts`, as ordinary dependencies published on npmjs: the manifest names each by its published version, the lock resolves each from the npm registry, and none is vendored, referenced by `file:` or listed in `bundleDependencies`. A package published on npmjs depends on published packages only. The compiler toolchain PACKAGES bundles (`typescript`, `@types/node`) is not a KAAL library and is unaffected.
