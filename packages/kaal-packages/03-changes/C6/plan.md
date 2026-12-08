# PLAN - PACKAGES supplies Node typings to declared builds

## Intent

BOOTS ([#3887](https://github.com/Kai-Hacks-AI/KAAL/pull/3887)) and CHANGES ([#3883](https://github.com/Kai-Hacks-AI/KAAL/pull/3883)) declare TypeScript builds that use Node's modules and globals, and both would carry local typing shims. Kai ruled that Node typing comes from PACKAGES. PACKAGES already pins and bundles the TypeScript compiler for declared builds ([REQ7](../../11-requirements/req7.md)). This PLAN proposes that it do the same for `@types/node`, so a consumer declares its build and needs no shim, no devDependency and no installed typings.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [G1](gaps/G1-node-typings-not-supplied.md) | A declared build that imports `node:` modules or uses `process` fails unless the consumer brings its own Node typings. Consumers write local shims. | Pick makes a pinned, bundled `@types/node` available to the declared build, whatever the consumer's project file says about `types`, records its name and version in the receipt, and refuses the build if the bundled declarations are missing or another version. |

New requirement [REQ9](../../11-requirements/req9.md) carries this. `@types/node` is a third-party dependency of PACKAGES. It is declared with an exact `24.x` version in the manifest and the lockfile and listed in `bundleDependencies`, as TypeScript is. The version follows the supported Node line, Node 24 or later.

## Verification

The enduring Case [T10](../../11-requirements/T10-node-typings-supplied.md) verifies REQ9. It is described now and made executable in the DO. Its fixture declares a build that imports `node:fs` and uses `process`, installs the PACKAGES tarball offline into a consumer that has no `@types/node`, runs Pick through the installed command, and expects emitted JavaScript that runs, with the typings version in the receipt. A second fixture with the bundled declarations missing or another version expects no successful receipt. The change Case beside G1 tests the delta directly through the installed command on the same kind of fixture, with no shim, and runs and reads no other Case. T8 and the other Cases stay GREEN. No file stores a status.

## Scope

PLAN only. Which compiler flags wire the declarations in (`--typeRoots`, `--types` or the project file) is a DO decision, kept inside the public behavior above. The consumers' own gaps (BOOTS, CHANGES) are theirs. This PLAN adds no npm publication and no Ship or Confirm work.
