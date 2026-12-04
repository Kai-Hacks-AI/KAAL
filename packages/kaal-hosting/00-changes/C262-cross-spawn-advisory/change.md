# C262 change

## From

Hosting's runtime dependency `cross-spawn` is pinned to 7.0.6, which has a critical command-injection flaw on Windows when a batch file is spawned. No Case judges the pinned or the resolved version against the fixed one, so the pin stayed until a scanner found it.

## To

The dependency moves to the fixed version and a Case keeps it there. (hosting/C262)

1. **hosting/F132** [hosting/I5]: Hosting's runtime dependencies are exact versions, and `cross-spawn` is at or above 7.1.0, the version that fixes the Windows command-injection advisory (alerts #5 and #6). No copy of `cross-spawn` in the repository's lock file resolves below it. The floor is written once, in the Case that judges it, and follows the advisory: a later advisory raises it in a Change of its own.
2. **The change itself (the DO).** `packages/kaal-hosting/package.json` pins `cross-spawn` `7.1.0` exactly. `package-lock.json` is refreshed so that its one `cross-spawn` entry is 7.1.0; the refresh is made with the package manager and changes no other package's version (the DO shows the lock diff is that entry, its integrity and its resolved address only; if the manager moves anything else, the DO stops and says so). `foreground-child` keeps its range `^7.0.6`, which 7.1.0 satisfies.
3. **Cases.**
   - hosting/T2031 (outer Case, `04-test/engineering-check/publisher/`: it reads the manifest): `package.json` pins `cross-spawn` to an exact version (no range) that is 7.1.0 or later.
   - hosting/T2032 (outer Case, same file): every `cross-spawn` entry in the repository's `package-lock.json` resolves to 7.1.0 or later, so a nested older copy cannot hide under the pin.
   - Both fail on `main` (7.0.6), for the right reason; both pass on the DO.
4. **Existing Cases that follow (named here, so the DO changes nothing unannounced).** The fixture of hosting/T174 in `dependency-successors.test.mjs` holds the exact dependency map: its `cross-spawn` entry becomes `7.1.0`. The original hosting/T83 in `release-record.test.mjs` is skipped by name in `test:publisher` and is left byte for byte, as hosting/T173 to T175 record; its stale map is unchanged. The text of hosting/F15 and the record `d8-fix-record.md` table are changed only where they quote the version: F15 says 7.1.0; the fix record is history and is left.
5. **Behavior.** Hosting's start behavior is unchanged: the existing start Cases (hosting/T206 to T216, T226) and the Git Cases pass on the three hosts without edit. The DO says so from the three-host run.
6. **The glob alert is not in this Change.** Glob 14.0.2 is a transitive of `test-exclude`, which belongs to the repository's coverage tooling, not to a Hosting dependency. A lock refresh for it touches a package Hosting does not own; the owner of that tooling takes it (Engineering), and the DO reports if the cross-spawn refresh changes it anyway.
7. **Question for Kai's review: the hotfix test.** Hosting found no in-repo path that passes untrusted input to a batch file on Windows (baseline above), so this goes through the normal flow, not a hotfix. If a consumer outside the repository calls `execute` with untrusted arguments on Windows, it is exposed until the package is published with 7.1.0.

## Because

A critical advisory names a version Hosting pins exactly. The fix is one version bump, and the Case that judges it keeps a later pin or a second copy from bringing it back.

## FAR (because of Features we have to Accept Regression)

1. Regression: none intended. The existing Cases keep their assertions; the T174 fixture changes one version number.
2. Accept list: none.
3. Feature Cases, RED today: T2031 and T2032 (drafts in this folder). T2031 fails on `7.0.6`, T2032 fails on the lock's 7.0.6 entry.

## Not in this Change

The glob alert, any other dependency, a range instead of an exact pin, the `engines` field, a `viaShim` change, a promotion, a publication and any WIRE.

## Questions

None beyond To 7.
