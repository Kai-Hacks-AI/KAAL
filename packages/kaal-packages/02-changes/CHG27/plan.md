# PLAN - CHG27, PACKAGES verifies itself, labels its Cases and answers the workflow standard

## Intent

Step 5 of the PACKAGES sequence (Kai 12-08). Three things that every KAAL package is asked for, and that the KAAL packages workflow (Engineering, standard STD1) needs from a package before it can run PACKAGES like HOSTS, SHARES and GUIDES:

1. **`kaal-packages verify self`**, the same invocation every KAAL package has for its self test: it runs the Cases the installed package ships, offline, and reports through the SHARES result (PASS, FAIL, UNKNOWN, ERROR).
2. **Case labels**: a Case that uses a test double says so and says what it supports (`target`), in the shape HOSTS CHG15 defined, so the label cannot lie.
3. **The workflow bridge**: the package scripts `test:source`, `test:changes` and `test:releases` of STD1 item 8, so that Engineering's workflow runs PACKAGES the way it runs the others, with the strict evidence STD1 asks for.

This is not CHG20. Its conformance suites (REQ18 to REQ20) are not carried. Only the idea that a package declares its self check in the manifest and ships those Cases is kept, and it is stated again here, smaller. CHG20 is not promoted.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-verify-self.md) | No self test; the tarball ships no Case. | The manifest key `kaal` may carry `selfCheck`, the folder of the shipped Cases. `kaal-packages verify self` runs them against the installed copy with plain `node --test` and reports a conforming result: PASS, FAIL when a Case fails, UNKNOWN when nothing ships or the run cannot tell. The shipped set is small, offline and fast. |
| [GAP2](gaps/GAP2-case-labels.md) | No Case says whether it uses a test double. | A Case that imports a fixture double (the fake registry or the local destination) declares `target` with only what it really supports; a Case that supports `real` imports no double. |
| [GAP3](gaps/GAP3-workflow-bridge.md) | One script runs everything. | `test:source`, `test:changes`, `test:releases` exist; together they account for every Case, none twice; strict: any skip, todo, cancel or an exit the Cases do not explain is not a pass; a scope that cannot be told gives exit 2. |

Change Cases: [TC63](gaps/GAP1-verify-self.case.test.ts), [TC64](gaps/GAP2-case-labels.case.test.ts), [TC65](gaps/GAP3-workflow-bridge.case.test.ts). Executable and RED until the DO (they fail at import until the CHG25 baseline exists). They test through the public interface and die with the Change. New requirements: REQ22 (self test), REQ23 (Case labels), REQ24 (the package answers the workflow standard). The DO promotes an enduring Case for each.

## How it is shaped

- The shipped Cases are chosen by the DO, not by this PLAN, under three limits: they need no network, they run in seconds, and they test the installed command through its public interface (help, a Pick and a Pack of a tiny package). Which Cases ship is declared by `kaal.selfCheck`, not discovered by name.
- The label keys are the ones HOSTS CHG15 (on main) defined: top-level `target: [fake, real]`, the test double called `fake`. PACKAGES has no abstraction of HOSTS yet, so it adds no nested package block; that arrives with step 7. The label rule is the Case standard of TESTS; PACKAGES applies it and does not redefine it.
- The bridge is a temporary one, like HOSTS CHG9 amendment 4 (#4421): a runner kept outside the shipped files (`14-operations/`), built on the same discovery for all three scripts so the three scopes cannot overlap. The folders are `03-changes` (after CHG23) and `02-releases`; the workflow, not a package marker, establishes that a scope is empty. JUnit is the workflow's business, not PACKAGES'.

## Needs and order

| Block | Need | Owner |
| --- | --- | --- |
| [BLK1](blocks/BLK1-converged-typescript-baseline.md) | CHG22, CHG23, CHG24 are on main (the converged baseline) and the CHG25 DO is merged: PACKAGES is TypeScript. | PACKAGES |
| [BLK2](blocks/BLK2-workflow-standard-on-main.md) | The Engineering workflow standard STD1 (item 8) and the Case labels of HOSTS CHG15 are on main. | Engineering, HOSTS |

Both are on main today except the PACKAGES part of BLK1. CHG26 (commands follow the SHARES contract) comes first, so `verify self` reports through the result the other commands already use.

## Scope

PLAN only. Not here: the Engineering workflow itself (Engineering's, WIRE needs Kai's go), the eval, Confirm reading the registry, HOSTS (step 7). No publication, WIRE, permission or ruleset change. PACKAGES stays private.
