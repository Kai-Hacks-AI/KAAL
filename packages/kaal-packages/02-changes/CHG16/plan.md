# PLAN - CHG16, build the declared output in place

## Intent

Engineering CI runs the Cases of packages that declare a TypeScript build (BOOTS, SHARES, CHANGES). Some of those Cases need the built output, but Pick builds only into a stage and removes it, so CI has nothing to read, and the only alternative is for the consumer to call `tsc` itself, which duplicates Pick and bypasses PACKAGES' toolchain pin. The consumer asked for a PACKAGES-owned way to emit the declared output in place.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-build-in-place.md) | No command emits the declared output in the package. | `kaal-packages build <package-dir> [--compiler <toolchain-dir>]` emits it into the declared output folder of the package, cleaned and rebuilt each run, under the same pins and refusals as Pick, and reports through the common command contract. |

The change Case [TC33](gaps/GAP1-build-in-place.case.test.mjs) tests the delta through the installed command. It is executable and RED until the DO. REQ15 is new and has no Case of its own yet: the DO promotes a target Case for it.

## Scope

PLAN only. The command writes no receipt and does not select, pack or ship. Its exit codes and result are the common command contract's, which SHARES states. The DO decides how the build code is shared with Pick, and keeps Pick's behaviour and refusals unchanged. A package without a declaration is refused (ERROR). The output folder is never committed (gitignored by the consumer). No publication, WIRE, permission or ruleset change.
