# PLAN - CHG14, Pick carries the dependencies a package bundles

## Intent

BOOTS cannot Pick for rc.0. It bundles `@kaihacksai/kaal-shares` as its dependency from the verified local tarball ([the pattern](../../14-operations/shares-dependency.md), as TESTS does), and Pick of that package fails with `The selected path is not a regular file: node_modules/@kaihacksai/kaal-shares/AGENTS.md`. The declared build stages a copy of the package and symlinks the source `node_modules` into it, so that the compiler finds its dependencies. Pick then lists the files npm packs, which includes the bundled dependency, and refuses each of them because it lies behind the symlink. A built package can therefore not carry a bundled library. This is a hotfix-sized gap in [REQ7](../../11-requirements/req7.md) (the declared build), narrow like the CHG12 repair.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-bundled-dependency-picked.md) | Pick of a declared-build package that bundles a dependency is refused: the bundled files are behind a symlink and are not regular files. | Pick of such a package succeeds, selects the bundled dependency's files as regular files with their own integrity, and Pack and installation carry them, so the installed package runs with its library. |

The change Case [TC31](gaps/GAP1-bundled-dependency-picked.case.test.mjs) tests the delta of GAP1 through the public interface (`pick`, `pack`, install, run) with a small bundled library as its fixture. It is executable and RED until the DO.

## Scope

PLAN only, with no DO until it lands. Nothing about what Pick refuses changes: a symlink among the build inputs, a file that is not regular, and a path outside the package stay refused. The DO decides how the bundled dependencies reach the staged package (copying the declared `bundleDependencies` in place of the symlink is the likely smallest change) and keeps the build resolving its other dependencies as today. No requirement and no existing Case change. No publication, WIRE or ruleset change.
