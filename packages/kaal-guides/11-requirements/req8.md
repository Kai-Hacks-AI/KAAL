---
id: REQ8
guid: ea8f0edf-fc73-4388-96b1-048ac0ef5f03
---

# REQ8 - GUIDES builds itself and tests itself with nothing but GUIDES

The evidence that GUIDES works needs nothing but the GUIDES package. A checkout of the package alone installs its locked dependencies, builds itself and runs its Cases with plain `node --test`. The package has a lock file, a `build` script and a `test` script that is plain `node --test`, and no other package of the repository, no runner and no report format is needed. The shared command contract SHARES is a normal installed dependency, as it is today. The upstream validator is an external prerequisite: without it the Cases that need it read UNKNOWN, never RED and never GREEN. Plain `node --test` finds only Cases: the parameterised rules suite is run by the command, not discovered.

[TC28](test-cases/TC28-guides-builds-and-tests-itself.test.mjs) verifies it by reading the package.
