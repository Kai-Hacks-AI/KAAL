# Guard: acceptance suite to Engineering (PLAN)

Capability: Guard. `guard/C236`, Cases `guard/T1938` and `guard/T1939` (ids from Core).
Collector: kaal/guard/outer-acceptance, cut from main. Destination: main, queued behind the 2 Dec delivery. It follows guard/C231 (dependency alignment, DO-1 merged).

## Request

Kai's dependency rules: no KAAL-to-KAAL dependency in a package, Hosting logic only in Hosting, and Engineering owns cross-product composition. Guard's acceptance harness composes Guard with Hosting (`executeSync`, `prepare`, `isolatedEnvironment`) to install the packed package into a fresh consumer. `lib/` and `bin/` import no KAAL package, so that composition is the only reason `@kaihacksai/kaal-hosting` is declared. The CPO's approval of guard/C231 split its DO: DO-1 (one Git reader) is merged; this PLAN is DO-2, written as its own Change because it moves the shipped outer loop of Guard's consumer verification and changes requirements.

## Change

PLAN of the boundary, travelling alone: guard/T1938 and guard/T1939 in engineering/guard/testing.md, the Change row in engineering/guard/change.md, the inventory engineering/guard/acceptance/package/moved-ids.json (the 72 identifiers the five outer files carry today) and the RED file engineering/guard/acceptance/outer-move.red.mjs.

1. **The outer suite moves to Engineering, whole.** `harness.mjs`, `requirements-support.mjs` and the five outer files (intent, requirements, requirements-configuration, requirements-installation, architecture: 225 Cases in 72 identifiers) move from `packages/kaal-guard/test/acceptance/` to `engineering/guard/acceptance/package/`, under the same names. Every Case keeps its id and what it asserts. Engineering owns the folder and reviews this PLAN.
2. **They run in Engineering's lane against the packed package.** The root `package.json` script `test:engineering` names the moved files (or the folder `engineering/guard/acceptance/package/`), and the DO adds that to the script: a file in the folder that no script names runs in no lane. The harness packs the checkout's `packages/kaal-guard/` itself (`npm pack`, once per run, as it does today) and installs that tarball into a fresh consumer; its path to the package is the repository-relative `packages/kaal-guard/`, and no run depends on an installed Guard. Nothing is left running in no lane: guard/T1938 checks that every identifier of the inventory is in a test file under the folder and in none under the package, and that `test:engineering` runs those files.
3. **The package declares no KAAL package.** `package.json` loses `dependencies["@kaihacksai/kaal-hosting"]` and `"test/acceptance"` from `files`; nothing under `packages/kaal-guard/` imports Hosting.
4. **What consumer verification keeps.** `npm explore @kaihacksai/kaal-guard -- npm test` still checks the prerequisites, the installed files against the shipped manifest, the consumer's integrity, and runs the Code loop (the 73 inner Cases in `test/unit/`) against the installed copy, with coverage judged from the manifest, and ends in one result. It no longer runs the outer loop: the identifiers the outer files covered are declared in `test/verify.json` as **allocated to the publisher's Engineering Test Plan**, the mechanism guard/F38 already defines, and are reported as not verified by this run, never counted as covered. A consumer does not need Hosting installed to verify.
5. **Requirement changes, for the CPO.** guard/F31 (what ships): the outer acceptance cases and their harness no longer ship; the verification entry and the inner Code tests do. guard/F34, guard/F37 and guard/F38 are read with the new allocations. guard/N6 and guard/A8 (package independence): the package depends on no other KAAL element at all, not even Hosting; the harness composition is Engineering's. guard/T31 (acceptance boundary closed) moves with its file and states the closed boundary of the moved suite; guard/T45 moves and is unchanged in what it asserts, except that it no longer asserts the Hosting dependency.

## Case-to-lane mapping

| Case set | From | To | Lane |
|---|---|---|---|
| intent.test.mjs (11) | package acceptance, Intent loop | engineering/guard/acceptance/package/ | Engineering, packed package |
| requirements.test.mjs (86), requirements-configuration.test.mjs (54), requirements-installation.test.mjs (64) | package acceptance, Requirements loop | same folder | Engineering, packed package |
| architecture.test.mjs (10, incl. guard/T31 and guard/T45's neighbours) | package acceptance, Architecture loop | same folder | Engineering, packed package |
| test/unit/*.test.mjs (73) | package | stays | consumer verification (Code loop), and Engineering |

guard/T1938, in the RED file, fails on any identifier that would run in no lane; Engineering confirms that none loses its evidence.

## Verification

- guard/T1938: every identifier of `moved-ids.json` is carried by a test file under `engineering/guard/acceptance/package/` and by none under `packages/kaal-guard/test/acceptance/`, and the root `test:engineering` script runs every such test file, by its path or by the folder.
- guard/T1939: `package.json` declares no `@kaihacksai/kaal-` package and does not ship `test/acceptance`, nothing under `packages/kaal-guard/` imports Hosting, and `test/verify.json` lists only the Code loop and allocates each moved identifier to the publisher, each allocated identifier being carried by an Engineering test.

## Scope

A move and the requirement words it needs, with the shipped manifest regenerated. No behaviour of Guard changes. guard/T1923 (guard/C231) turns GREEN with it.

## Boundary

No WIRE, no ruleset edit, no retirement, no publication.
