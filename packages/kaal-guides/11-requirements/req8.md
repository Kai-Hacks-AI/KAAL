---
id: REQ8
guid: ea8f0edf-fc73-4388-96b1-048ac0ef5f03
---

# REQ8 - GUIDES builds itself and tests itself with nothing but GUIDES

The evidence that GUIDES works needs nothing but the GUIDES package. A checkout of the package alone installs its locked dependencies, builds itself and runs its Cases with plain `node --test`, as HOSTS does. The package declares its own compiler as a locked development dependency, a `build` script that compiles `13-source` into `dist`, and a `test` script that is plain `node --test`; it needs no other package of the repository, no runner and no report format. The shared command contract SHARES is a normal installed dependency, as it is today. Plain `node --test` finds only Cases: the parameterised rules suite is run by the command, by path, and is not discovered.

The upstream validator is an external prerequisite, and a green test run must not hide that essential Cases did not run. With `KAAL_REQUIRE_VALIDATOR=1` the Cases that need the validator fail when it is missing instead of reading UNKNOWN. Without it set they keep reading UNKNOWN, never RED and never GREEN. Installing the pinned validator and setting the variable is the workflow's business (Engineering).

[TC28](test-cases/TC28-guides-builds-and-tests-itself.test.ts) verifies the build and test scripts by reading the package; the validator requirement is verified by GAP4's Case while the Change is open.

The validator is a declared, pinned tool of GUIDES: the manifest names it and its exact version (`kaalTools`), apart from runtime and development dependencies, and a workflow installs exactly that version before it verifies anything. A verification states the version it used; a validator that cannot be installed leaves what depends on it UNKNOWN. The source run and the Change Cases are split by folder: `test:source` runs every Case except those under `**/gaps/**` and `**/blocks/**`, `test:changes` runs only the Cases under `**/gaps/**`, and `test:releases` only those under `**/blocks/**`. The three scripts together run every Case exactly once, nothing is left out by a list, and each passes the runner's arguments through. An empty `test:changes` or `test:releases` exits 0 and prints exactly the line `{"schema":"kaal-tests/empty-scope@1","scope":"changes","files":0,"empty":true}` (scope `changes` or `releases`) and nothing else on stdout. The rules suite belongs to the installed Skill rows and is in neither.

[TC36](../02-changes/CHG7/gaps/GAP5-validator-not-declared.case.test.ts) and [TC37](../02-changes/CHG7/gaps/GAP6-change-cases-in-source-run.case.test.ts) verify these while the Change is open.
