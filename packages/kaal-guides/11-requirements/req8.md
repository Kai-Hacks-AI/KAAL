---
id: REQ8
guid: ea8f0edf-fc73-4388-96b1-048ac0ef5f03
---

# REQ8 - GUIDES builds itself and tests itself with nothing but GUIDES

The evidence that GUIDES works needs nothing but the GUIDES package. A checkout of the package alone installs its locked dependencies, builds itself and runs its Cases with plain `node --test`, as HOSTS does. The package declares its own compiler as a locked development dependency, a `build` script that compiles `13-source` into `dist`, and a `test` script that is plain `node --test`; it needs no other package of the repository, no runner and no report format. The shared command contract SHARES is a normal installed dependency, as it is today. Plain `node --test` finds only Cases: the parameterised rules suite is run by the command, by path, and is not discovered.

The upstream validator is an external prerequisite, and a green test run must not hide that essential Cases did not run. With `KAAL_REQUIRE_VALIDATOR=1` the Cases that need the validator fail when it is missing instead of reading UNKNOWN. Without it set they keep reading UNKNOWN, never RED and never GREEN. Installing the pinned validator and setting the variable is the workflow's business (Engineering).

[TC28](test-cases/TC28-guides-builds-and-tests-itself.test.ts) verifies the build and test scripts by reading the package; the validator requirement is verified by GAP4's Case while the Change is open.

The validator is a declared, pinned tool of GUIDES: the manifest names it and its exact version (`kaalTools`), apart from runtime and development dependencies, and a workflow installs exactly that version before it verifies anything. A verification states the version it used; a validator that cannot be installed leaves what depends on it UNKNOWN. Block Cases that wait for a supplier's report are not hidden in a test run: `test:source` runs the Cases a checkout alone can judge and `test:excluded` prints each one it leaves out as JSON `[{id, title, reason, outcome}]` and says why, exiting 0, 1 if an excluded Case failed, or 2 if it cannot tell. This bridge is temporary, until PLANS carries it.

[TC36](../02-changes/CHG7/gaps/GAP5-validator-not-declared.case.test.ts) and [TC37](../02-changes/CHG7/gaps/GAP6-hidden-supplier-blocks.case.test.ts) verify these while the Change is open.
