# Consuming HOSTS before it is on npmjs

Ship and Confirm reach npmjs through HOSTS (`viewPackage`, `fetchTarball`, `stagePublish`). PACKAGES consumes `@kaihacksai/kaal-hosts` as a **bundled dependency** installed from the verified local tarball, the pattern of [shares-dependency.md](shares-dependency.md): the tarball sits at `vendor/kaihacksai-kaal-hosts-0.0.1-rc.0.tgz` (force-added), the manifest names the plain version and lists it in `bundleDependencies`, and the lock records the vendored `file:` resolution.

The vendored tarball is built from the HOSTS source at main commit `110881a59aeef37f51f20f1292a3b198aa9ac686`, with Pick and Pack of PACKAGES, and is identified by its digest, not by its version string (the version is still `0.0.1-rc.0`):

- tarball integrity `sha512-7b2BeFHVVGK7ug7Z19Ybgsidodl84EfXlhtLPy465HbxBEVFeOKPDoGAql2uOrteJlj2aG/xvJLDCoOVP1DPew==`
- content integrity `sha512-Z8eVOgWfAOxjOkLpkFgEjRus3JWxDMtydtPHO06U4mcysVjScaz5u7NmW26WtR7VLk86NX1SyCfH/mimkcVfXQ==`

These are the digests HOSTS pinned for its RH2 evaluation. When HOSTS is published, replace the `file:` spec with the published version, delete the tarball, and refresh the lock.
