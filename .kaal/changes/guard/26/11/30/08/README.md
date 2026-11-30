# Guard: acceptance suite to Engineering (PLAN)

Capability: Guard. `guard/C236`, Cases `guard/T1938`, `guard/T1939` and `guard/T1940` (ids from Core).
Collector: kaal/guard/outer-acceptance, cut from main. Destination: main, queued behind the 2 Dec delivery. It follows guard/C231 (dependency alignment, DO-1 merged).

## Request

Kai's dependency rules: no KAAL-to-KAAL dependency in a package, Hosting logic only in Hosting, and Engineering owns cross-product composition. Guard's acceptance harness composes Guard with Hosting (`executeSync`, `prepare`, `isolatedEnvironment`) to install the packed package into a fresh consumer. `lib/` and `bin/` import no KAAL package, so that composition is the only reason `@kaihacksai/kaal-hosting` is declared. The CPO's approval of guard/C231 split its DO: DO-1 (one Git reader) is merged; this PLAN is DO-2, written as its own Change because it moves the shipped outer loop of Guard's consumer verification and changes requirements.

## Change

PLAN of the boundary, travelling alone: guard/T1938 and guard/T1939 in engineering/guard/testing.md, the Change row in engineering/guard/change.md, the inventories engineering/guard/acceptance/package/moved-ids.json (the 72 Case identifiers the five outer files carry today), moved-counts.json (their 72 Cases, by file) and moved-identifiers.json (the 52 product identifiers those Cases cover, each with its moved Cases and whether the Code loop also covers it) and the RED file engineering/guard/acceptance/outer-move.red.mjs.

1. **The outer suite moves to Engineering, whole.** `harness.mjs`, `requirements-support.mjs` and the five outer files (intent, requirements, requirements-configuration, requirements-installation, architecture: 72 Cases, one for each of its 72 identifiers) move from `packages/kaal-guard/test/acceptance/` to `engineering/guard/acceptance/package/`, under the same names. Every Case keeps its id and what it asserts. Engineering owns the folder and reviews this PLAN.
2. **They run in Engineering's lane against the packed package.** The root `package.json` script `test:engineering` names the moved files (or the folder `engineering/guard/acceptance/package/`), and the DO adds that to the script: a file in the folder that no script names runs in no lane. The harness packs the checkout's `packages/kaal-guard/` itself (`npm pack`, once per run, as it does today) and installs that tarball into a fresh consumer; its path to the package is the repository-relative `packages/kaal-guard/`, and no run depends on an installed Guard. Nothing is left running in no lane: guard/T1938 checks that every identifier of the inventory is in a test file under the folder and in none under the package, that `test:engineering` runs those files, and that running them executes all 72 Cases against the tarball packed from this checkout.
3. **The package declares no KAAL package.** `package.json` loses `dependencies["@kaihacksai/kaal-hosting"]` and `"test/acceptance"` from `files`; nothing under `packages/kaal-guard/` imports Hosting.
4. **What consumer verification keeps, and what it says about the rest.** `npm explore @kaihacksai/kaal-guard -- npm test` still checks the prerequisites, the installed files against the shipped manifest, the consumer's integrity, and runs the Code loop (the inner Cases in `test/unit/`) against the installed copy, with coverage judged from the manifest, and ends in one result. It no longer runs the outer loop, and it says so. Of the 52 product identifiers the outer Cases cover, 2 stay covered by the Code loop. The other 50 each get **their own allocation** in `test/verify.json`, keyed by that identifier, naming the Engineering suite file that carries its Cases, by file name. The run reports them as **not verified by this run, allocated to the publisher**, names the publisher's Engineering assurance, counts no allocated identifier as covered or passed, and keeps them out of its totals (guard/F38). A consumer does not need Hosting installed to verify.
5. **Requirement changes, for the CPO.** guard/F31 (what ships): the outer acceptance cases and their harness no longer ship; the verification entry and the inner Code tests do. guard/F34, guard/F37 and guard/F38 are read with the new allocations. guard/N6 and guard/A8 (package independence): the package depends on no other KAAL element at all, not even Hosting; the harness composition is Engineering's. guard/T31 (acceptance boundary closed) moves with its file and states the closed boundary of the moved suite; guard/T45 moves and is unchanged in what it asserts, except that it no longer asserts the Hosting dependency.

## Case-to-lane mapping

| Case set | From | To | Lane |
|---|---|---|---|
| intent.test.mjs (3) | package acceptance, Intent loop | engineering/guard/acceptance/package/ | Engineering, packed package |
| requirements.test.mjs (28), requirements-configuration.test.mjs (14), requirements-installation.test.mjs (20) | package acceptance, Requirements loop | same folder | Engineering, packed package |
| architecture.test.mjs (7, incl. guard/T31 and guard/T45's neighbours) | package acceptance, Architecture loop | same folder | Engineering, packed package |
| test/unit/*.test.mjs (the Code loop) | package | stays | consumer verification (Code loop), and Engineering |

guard/T1938, in the RED file, fails on any identifier that would run in no lane; Engineering confirms that none loses its evidence.

## Verification

- guard/T1938: every identifier of `moved-ids.json` is carried by a test file under `engineering/guard/acceptance/package/` and by none under `packages/kaal-guard/test/acceptance/`, and the root `test:engineering` script runs every such test file, by its path or by the folder.
- guard/T1938: every identifier of `moved-ids.json` is carried by a test file under `engineering/guard/acceptance/package/` and by none under `packages/kaal-guard/test/acceptance/`; the root `test:engineering` script runs every such test file, by its path or by the folder; and running the folder reports exactly the 72 Cases of `moved-counts.json` (per file) passed, none failed, skipped, todo, cancelled or blocked before a behavioural assertion, against the tarball packed from `packages/kaal-guard/` in that run (a lane Case asserts the installed consumer's tarball integrity equals a fresh pack's).
- guard/T1939: `package.json` declares no `@kaihacksai/kaal-` package and does not ship `test/acceptance`, nothing under `packages/kaal-guard/` imports Hosting, `test/verify.json` lists only the Code loop, and every product identifier of `moved-identifiers.json` that the Code loop does not cover has its own allocation, keyed by that identifier and naming, by file name, the Engineering suite file that carries its moved Cases (not another identifier's allocation). Shipped files name no path of the publisher's repository (guard/A8); the allocation names the publisher's Engineering Test Plan and the suite's file names, with no repository path and no Case identifier.
- guard/T1940: the consumer verification of the packed, installed package ends `verified` and reports the outer suite as not verified by this run, names the publisher's Engineering Test Plan and the suite files by name (no repository path), lists each allocated identifier under not verified, and counts none of them as covered or passed.

## Scope

A move and the requirement words it needs, with the shipped manifest regenerated. No behaviour of Guard changes. guard/T1923 (guard/C231) turns GREEN with it.

## Boundary

No WIRE, no ruleset edit, no retirement, no publication.

## Correction

The first draft counted 225 Cases and 73 inner Cases from `it(` text. The suite has 72 Cases (3, 28, 14, 20 and 7 by file), one for each of its 72 identifiers, as the runner counts them. The shipped manifest names the publisher's Engineering Test Plan and the suite files by name and no path of the publisher's repository, because guard/A8 forbids one in a shipped file; guard/T1939 and guard/T1940 say so.

## Amendment: Cases that read the old path

Running the whole Engineering suite after the move shows five Cases of the verification itself that assumed the old structure. Each keeps its promise. Only what it reads or plants changes.

| Case | Change |
|---|---|
| guard/T109 | The delivered summary accounts for one loop, Code. The Case asserts that loop and still empties it to prove the run names it. |
| guard/T113 | The delivered harness is gone. The planted failing case makes its own fixture in the temporary directory, removes it, and fails. The run must leave that directory empty. |
| guard/N14, guard/T111 | The cited identifiers are read from the moved suite folder, not the package. |
| guard/I8 (guard/T101 and its neighbours) | No assertion changes. They fail only on a host without Node 24. |

No Case is added, removed or weakened.
