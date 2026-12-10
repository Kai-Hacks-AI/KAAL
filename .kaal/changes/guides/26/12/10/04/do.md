# DO - GUIDES uses the published SHARES

The DO is on the CHG15 PLAN [#4722](https://github.com/Kai-Hacks-AI/KAAL/pull/4722) (CPO-approved). BLK1 was met, so it started without waiting for the eval or `verify self`. Nothing is published, wired or authorised; `"private": true` stays.

## What changed

- `package.json`: `bundleDependencies` removed. `@kaihacksai/kaal-shares` stays a plain dependency at exactly `0.0.1-rc.0`.
- `vendor/` (the SHARES tarball) removed. `package-lock.json` refreshed from the registry: SHARES resolves from `https://registry.npmjs.org/...` with integrity `sha512-9hJ9RpwXIKMl5zgkXxSWfNrMtE2vsGnws5WooDBDxubfvHNArhlOj3tdQ8GGzRAG1FMv36yHEJwOjfzB/E7fxQ==`, no longer `inBundle`.
- `13-source/skills/kaal-guides/scripts/shares.d.ts` removed. The published SHARES exports its own declarations (`exports["."].types`), and strict compilation (`tsc -p tsconfig.check.json`, `strict` and `erasableSyntaxOnly`) passes without a local one. This clears the accepted rc.0 declarations debt early; the rc.1 declarations gate is met.
- Permanent Case TC58 verifies REQ13: the exact declared version, nothing bundled or vendored, the lockfile resolving from npmjs with the published integrity, and no local declaration. REQ13 links it. TC54 (GAP1) is GREEN.

## Verified

- Locally: `test:source` 28 of 28, `test:changes` 34 pass, 0 fail, 2 todo (TC16 and BLK1 TC55, which read supplied evidence).
- BLK1 TC55 is GREEN on the supplied packument and a clean lock-only resolution.
- The packed artifact (through PACKAGES `pick` then `pack`: verdict ready-to-pack, no findings) installs into an empty folder; `@kaihacksai/kaal-shares@0.0.1-rc.0` resolves from `registry.npmjs.org` with the same integrity, and `kaal-guides help` runs. Tarball integrity at this head: `sha512-I42icIM11fWaenGppvInUxaKlWulwdeK8nm4ZBAUVkPNCTscvjtd1waFEPlQwRJOzk7/KKYift5K1CtZFF18Wg==` (it changes with any later commit; the release record states the final one).

## Not done here

The eval run and `verify self` (release gates for the publication), the release record, `private`, and any publication.
