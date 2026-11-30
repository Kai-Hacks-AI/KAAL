# Guard: dependency alignment (PLAN)

Capability: Guard. `guard/C231`, Cases `guard/T1923` and `guard/T1924` (ids from Core).
Collector: kaal/guard/dependency-alignment. Destination: main through a separate promotion, queued behind the 2 Dec delivery.

## Request

Package dependency decision 4: Hosting logic is not implemented in other packages. Two findings on Guard: `package.json` lists `@kaihacksai/kaal-hosting` as a runtime dependency while `lib/` and `bin/` do not import it (only `test/acceptance/harness.mjs` does), and `lib/state.mjs` runs `git` itself beside `lib/git.mjs`. Decision 7: layout migration, dependency alignment and naming are separate Changes; this one is the dependency alignment and preserves the layout.

## Change

PLAN of the boundary, travelling alone: guard/T1923 and guard/T1924 in engineering/guard/testing.md, the Change row in engineering/guard/change.md and the RED file engineering/guard/acceptance/dependencies.red.mjs. The DO moves the Hosting dependency to where it is used and routes Git reading through one module. It removes no behaviour.

- **No KAAL-to-KAAL dependency that is not used.** Kai's package-dependency rule (11-29): a package depends at runtime only on Foundation and Hosting, there are no KAAL-to-KAAL dev dependencies, and Engineering owns cross-product composition. Guard does not import Hosting in `lib/` or `bin/`, so it declares no KAAL dependency at all. The acceptance harness that does use Hosting (`executeSync`, `prepare`, `isolatedEnvironment`) is composition, so it is placed in Engineering (`engineering/guard/acceptance/`), with the acceptance Cases that need it; the package keeps its own unit and inner Cases, which need no Hosting. Guard's own Git reading stays Guard's: it supplies facts to a declared check (the narrow-adapter rule), and whether any of it belongs in Hosting is the Hosting thread's decision, not made here.
- **One Git reader.** `lib/state.mjs` reads Git through `lib/git.mjs`'s one function, not its own `spawnSync("git")`.

The Cases that name Hosting as the one declared element (guard/T31's allowance for `harness.mjs`, guard/T45's dependency assertion, guard/N6, guard/A8) change with it, which this PLAN states in advance. If the DO finds the move of the harness larger than one Change, it stops and raises the split before changing a Case.

## Verification

- guard/T1923: `package.json` lists no KAAL package as a dependency or devDependency, every runtime dependency is imported by `lib/` or `bin/`, and nothing under `packages/kaal-guard/` imports `@kaihacksai/kaal-hosting`.
- guard/T1924: `child_process` is imported by `lib/git.mjs` and by no other module in `lib/` that reads Git, so Git is read in one place.

## Scope

Narrow. No behaviour change: the unit and acceptance Cases pass as before. No layout move, no rename, no WIRE, ruleset or retirement.

## Boundary

No WIRE, no ruleset edit, no retirement.

## DO-1 (split by the CPO's approval)

The DO splits in two, as the approval allows. DO-1 makes guard/T1924 GREEN: `lib/git.mjs` exports `run`, the one place Guard runs Git, and `lib/state.mjs` and `lib/trusted.mjs` call it. No behaviour changes. guard/T1923 stays RED: it needs the harness move (DO-2), which changes guard/T31, guard/T45, guard/N6 and guard/A8 and follows a narrow PLAN amendment with Engineering. No Case is changed here; the RED file keeps both Cases until DO-2.
