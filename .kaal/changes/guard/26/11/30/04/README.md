# Guard: dependency alignment (PLAN)

Capability: Guard. `guard/C231`, Cases `guard/T1923` and `guard/T1924` (ids from Core).
Collector: kaal/guard/dependency-alignment. Destination: main through a separate promotion, queued behind the 2 Dec delivery.

## Request

Package dependency decision 4: Hosting logic is not implemented in other packages. Two findings on Guard: `package.json` lists `@kaihacksai/kaal-hosting` as a runtime dependency while `lib/` and `bin/` do not import it (only `test/acceptance/harness.mjs` does), and `lib/state.mjs` runs `git` itself beside `lib/git.mjs`. Decision 7: layout migration, dependency alignment and naming are separate Changes; this one is the dependency alignment and preserves the layout.

## Change

PLAN of the boundary, travelling alone: guard/T1923 and guard/T1924 in engineering/guard/testing.md, the Change row in engineering/guard/change.md and the RED file engineering/guard/acceptance/dependencies.red.mjs. The DO moves the Hosting dependency to where it is used and routes Git reading through one module. It removes no behaviour.

- **Declared where used.** A package lists as a runtime dependency only what `lib/` and `bin/` import. Hosting, imported only by the test harness, moves to `devDependencies`. Guard's own Git reading stays Guard's: it supplies facts to a declared check (the narrow-adapter rule), and whether any of it belongs in Hosting is the Hosting thread's decision, not made here.
- **One Git reader.** `lib/state.mjs` reads Git through `lib/git.mjs`'s one function, not its own `spawnSync("git")`.

The Case guard/T45 asserts the installed `dependencies` equal exactly Hosting; the DO changes it to equal what `lib/` and `bin/` import (none), which this PLAN states in advance.

## Verification

- guard/T1923: every runtime dependency in `package.json` is imported by `lib/` or `bin/`, and every module they import outside Node and the package is a runtime dependency; Hosting, used only by tests, is a `devDependency`.
- guard/T1924: `child_process` is imported by `lib/git.mjs` and by no other module in `lib/` that reads Git, so Git is read in one place.

## Scope

Narrow. No behaviour change: the unit and acceptance Cases pass as before. No layout move, no rename, no WIRE, ruleset or retirement.

## Boundary

No WIRE, no ruleset edit, no retirement.
