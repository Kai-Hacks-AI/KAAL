---
id: CHG64
guid: 3151b16f-f4aa-416a-b06b-0b6aa2001377
---

# PLAN - the bin `tests-bin.sh` returns from a Pick can resolve its dependencies

## Why

A regression from the wiring of CHG51 (#5023), found by GUIDES in `verify kaal-guides`: `tests-bin.sh` picks `packages/kaal-tests` into a temporary folder and returns the bin inside the Pick's `dist`. That folder has no `node_modules`, and TESTS imports its published dependency `@kaihacksai/kaal-shares` (TESTS CHG14), so every observer step ends with `Cannot find package`, exit 3. CI therefore says nothing about the Cases it observes. It is not an rc.0 dependency for GUIDES, but it makes CI unusable as verification evidence, and the CPO asks for it first.

## From

The bin returned for a package with a build cannot run: nothing installs the package's declared dependencies next to the Pick.

## To

After a successful Pick, `tests-bin.sh` installs the `dependencies` of the package's own `package.json` (exact declared specifiers) into the Pick folder with `npm install --omit=dev --ignore-scripts --no-audit --no-fund --prefix <dist> <name>@<spec> ...`, and only then prints the bin. No dependencies, or no build, means no install. A failed install is `UNKNOWN (the dependencies of the Pick could not be installed)`, exit 2, with no bin printed and no fallback to a source path. Only the script changes; the wired copy follows by one WIRE with Kai's go. The install reads the declared dependencies from the package source, not from the Pick, so it does not depend on what Pick copies into `dist`.

## Because

Pack packs `dist` unchanged and an installed package gets its dependencies from npm; a Pick folder used as an executable is the same situation without the install. Consumers rely on the declared entry (workflow standard item 12), so the entry must run. UNKNOWN stays distinct from a verdict: a bin that cannot run must not look like a Case result.

## Test Cases

[TC694](gaps/GAP1-the-returned-bin-resolves-its-declared-dependencies.case.test.ts) verifies [GAP1](gaps/GAP1-the-returned-bin-resolves-its-declared-dependencies.md); [TC695](gaps/GAP2-a-dependency-install-that-fails-is-unknown.case.test.ts) verifies [GAP2](gaps/GAP2-a-dependency-install-that-fails-is-unknown.md). They run the real script against a stub PACKAGES tool (a Pick without `node_modules`) and a fake `npm`, and run the printed bin with Node: it resolves the dependency; the install uses the exact specifier, production only, no scripts, under the Pick folder; no dependencies means no install; a failed install is UNKNOWN with no bin and no source fallback. RED today (4 of 5 tests; the one GREEN is the existing "no dependencies, no install"); validated 5/5 GREEN against a throwaway script change, which is removed.

## Order

Collector `kaal/engineering/tests-bin-deps` from main. DO: the script only. Promotion, then one WIRE of `.github/scripts/tests-bin.sh` (a copy of main), with Kai's go on its exact PR. Limit: the real Pick contents and the real npm install are not reproduced offline here; the first CI run after the WIRE is the live witness.

## Out of scope

Any WIRE, change to TESTS, PACKAGES or the workflows, and the CHG51 Cases.
