# PLAN - CHG13, a bundled KAAL library keeps PACKAGES standalone and its manifest valid

## Intent

Kai decided (2026-12-05) that a package consumes `@kaihacksai/kaal-shares` as a **bundled dependency** installed from a verified local tarball until SHARES is on npmjs ([the pattern](../../14-operations/shares-dependency.md)). CHG8 did so with the spec `file:vendor/<tarball>.tgz`. Running the whole suite after the Pick fix (CHG12) showed what that left behind, and it is already RED on main in [TC6](../../11-requirements/T6-independent-install.test.mjs) (NFR1, standalone installation): the installed PACKAGES is **invalid for `npm ls`**, because a published manifest carrying a `file:` path names something that does not exist where it is installed, and TC6 cannot tell a KAAL library that is bundled inside PACKAGES from a separate KAAL package that PACKAGES depends on.

NFR1 says that PACKAGES installs and runs independently of other KAAL packages. A bundled library is part of the one installed package, so nothing else has to be installed, and NFR1 holds. This Change makes the manifest say so and the Case test exactly that.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-bundled-library-manifest.md) | The installed PACKAGES is invalid for `npm ls`, and its manifest names the bundled SHARES library by a `file:` path. | The installed PACKAGES is valid for `npm ls`. Every KAAL dependency in its manifest is named by a plain version, is listed in `bundleDependencies` and is installed inside the package. The tarball it is built from is resolved through the lockfile for development only. |

The change Case [TC30](gaps/GAP1-bundled-library-manifest.case.test.mjs) tests the delta of GAP1 on the installed tool. It is executable and RED until the DO.

## The target Case that follows

The requirement Case TC6 (NFR1) asserts that the installed tool has no `@kaihacksai/*` dependency. That is stricter than NFR1: it forbids a bundled library, which is not a second package to install. Its assertion becomes: **no KAAL dependency of PACKAGES lies outside its bundle**, that is, every `@kaihacksai/*` dependency of the installed manifest is also in `bundleDependencies`. The remaining assertions of TC6 stay as they are (the sole installed KAAL package beside the tool, a valid `npm ls`, the declared build, a Pick). The narrowed TC6 stays RED until the DO because of the `npm ls` assertion. The Case change is made in this amendment of the PLAN so that the DO changes no Case.

## Scope

PLAN only, with no DO until it lands. The DO is the smallest change: the manifest names the library by its version with the library bundled, the lockfile resolves it to the vendored tarball for development and `npm ci`, and `build.mjs` keeps checking the bundled library against that version. Nothing else in the toolchain check changes. No publication, WIRE or ruleset change.
