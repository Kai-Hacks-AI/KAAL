# ACT - GUARDS CHG1, a protection register that traces a check to its protection points

This retrospective covers [GUARDS CHG1](../../../../../../../packages/kaal-guards/02-changes/CHG1/plan.md): the PLAN [#4171](https://github.com/Kai-Hacks-AI/KAAL/pull/4171), the amendment [#4194](https://github.com/Kai-Hacks-AI/KAAL/pull/4194) and the approved DO [#4214](https://github.com/Kai-Hacks-AI/KAAL/pull/4214). It is the GUARDS part of the first integrated assurance demonstration, the BUG2 hotfix journey.

## Liked

A small package answers four questions from files, without opening a workflow: where a protection applies, what it protects, which checks it uses and whether it is active. `kaal-guards register` and `kaal-guards trace <check>` read `guards.json` declarations, report facts in the SHARES result's `detail` and execute nothing; a check reference is opaque. Two CPO amendments made it sharper: declared, wired, active and demonstrated are four separate facts, and active and demonstrated stay UNKNOWN unless the consumer names evidence that records an explicit observed fact (a mere mention is not evidence). The package depends on SHARES only (bundled from the verified local tarball, as for BOOTS and TESTS) and not on CONTROLS, DETECTS or TESTS, so it delivers value alone and more in composition. All nine CHG1 Cases (TC1 to TC9) are GREEN on a local Node 24 build, observed with `kaal-tests verify`. No Case changed during the DO.

## Learned

- Declared, wired, active and demonstrated look like one yes or no until a reviewer asks for the evidence behind each. Name the evidence a state needs in the requirement, and make the Case include the negative (a point that is only mentioned).
- A name chosen in a PLAN can be overtaken by policy: the check-name prefix became workflow `KAAL guards` with jobs `protect <name>` (Engineering CHG9). One narrow amendment before promotion kept main from carrying the old name.
- Never merge `main` into a collector branch. Branching refused the DO as carrying main commits; the fix was to rebuild the branch on the collector tip with only the DO commit, so the rule is: a Change is the collector tip plus its own commits.
- Cases that run the built command are RED in CI while `KAAL tests - verify packages` has no build step. The package is not at fault, but the CI evidence (gate G) stays RED or UNKNOWN until the workflow builds the package first.
- The red check `verify Workflow names` (a stale allowance for `ci.yml:generic-name`) and the stale-event Branching and Change Isolation failures on superseded heads were not caused by this Change.

## Lacked

- CI evidence: the nine Cases are GREEN locally only; a build step in the tests workflow is Engineering's and a WIRE needs the Owner's go.
- The register only reads files. Live state on the platform stays UNKNOWN until HOSTS provides it, and no consumer has declared its protection points yet (Engineering's `guards.json` for admission into `hotfixing` and exit into main).
- No Agent Skill evaluation yet; the Skill source is in place and its eval follows in a later increment.
- `protect <subject>` (run declared safeguards) is not delivered; it remains a later CHG2 that reuses the same declarations.
- Nothing is on `main`, nothing is published, and no CI check named `KAAL guards` exists.

## Longed For

Promote the PLAN together with this DO, one at a time. Then Engineering declares its first protection points and the BUG2 journey shows them listed with their checks and states, and a CI build step turns the CI evidence GREEN. Later: CHG2 `protect <subject>`, HOSTS-backed live state, Ship and Confirm for `0.0.1-rc.0` on `next` after Kai's go.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No WIRE, ruleset, activation or npmjs publication was done.
