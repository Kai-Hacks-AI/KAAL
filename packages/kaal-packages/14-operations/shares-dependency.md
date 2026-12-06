# Consuming SHARES before it is on npmjs

Kai decided (2026-12-05): a package consumes `@kaihacksai/kaal-shares` as a **bundled dependency** installed from the
verified local tarball. When SHARES is published to npmjs, the dependency is replaced by the npmjs one. Every SHARES
consumer follows this pattern; the command contract itself stays in SHARES and is not restated here.

## Pattern

1. The tarball sits in the consumer package at `vendor/kaihacksai-kaal-shares-<version>.tgz` (force-added: `*.tgz` is ignored).
2. `package.json` declares `"@kaihacksai/kaal-shares": "file:vendor/<tarball>"` under `dependencies` and lists it in
   `bundleDependencies`, so the consumer's own tarball carries the library.
3. `package-lock.json` records it, so `npm ci` works offline.
4. Code imports `@kaihacksai/kaal-shares` and takes statuses, exit codes and the `kaal-shares/result@1` envelope from it.

## When SHARES is on npmjs

Replace the `file:` spec with the published version, delete `vendor/`, refresh the lock, keep `bundleDependencies`
if the consumer must stay self-contained. Nothing else changes.

## Refreshing the tarball

Build the library with Pick and Pack from `packages/kaal-shares`, then copy the verified tarball into `vendor/`.
