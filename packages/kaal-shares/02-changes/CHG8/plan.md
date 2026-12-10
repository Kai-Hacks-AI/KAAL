# PLAN - kaal-shares CHG8: the target-agnostic standard test of the command contract

## Why

The Owner (12-10): a capability does not know the details of others, so its controls and tests must be target agnostic; Engineering, the consumer, wires them, and the statement still works. For SHARES that means the command contract (exit codes 0 to 3, `kaal-shares/result@1`, help) gets a **standard** that any capability can be judged against, without SHARES naming one capability. Today SHARES can judge one result (`verify result`), tell a failed invocation from a reported result (`interpretRun`) and test itself (`verify self`), but there is no single standard test of a command. The consumer-compatibility row of CI (head SHARES against GUIDES) is the target-specific form of what this standard says in general.

## What

- **REQ20** (solution tree, `11-requirements/REQ20.md`): `judgeCommand` in the library and `kaal-shares verify command` (run records on standard input). Three checks, no wording: help exits 0 and prints; a result run is a reported result with a `tool` and the declared `kind`; a misuse run is a reported `ERROR`, exit 3. All three runs are mandatory (Owner/CPO decision 12-10: incorrect-invocation handling is part of every command contract). All pass is PASS, any observed non-conformance is FAIL (named), a missing or unreadable run, the misuse run included, is UNKNOWN, bad input is ERROR.
- **Target-agnostic by construction.** SHARES starts no process and names no package or path (REQ14). The consumer decides the targets and the invocations (for Engineering, per-package configuration under `.kaal/config/`), runs them and hands the captured `{ exit, stdout }` runs (help, result, misuse) to SHARES. The standard is the same for every target; adding a target changes the consumer's configuration, never SHARES.
- **LASER placement.** The library function in the Skill's `libs/`, the verb in `scripts/`, and a short `references/command-standard.md` (the run-record shape and how a consumer wires it). Nothing in `evals/`. The Skill's own self-check Cases (REQ18) gain the new verb's round trip.
- **Cases.** Target Case `REQ20-command_standard.test.ts` (TC321) beside its requirement, RED today. Change Case TC440 verifies GAP23, in this Change, and dies with it.

## Current and target

| Gap | Current (main) | Target | Case |
|---|---|---|---|
| [GAP23](gaps/GAP23-no-standard-command-test.md) | No standard test of a command; each consumer composes its own check. | `judgeCommand` and `verify command` exist and judge any target's runs the same way. | TC440 (change) |

## Does not break current plans

- Additive: no existing requirement, verb, exit code, schema or Case changes. `verify result`, `verify self` and `interpretRun` stay as they are.
- The published rc.0 is untouched. This ships in a later release (rc.1 scope, with the Owner's go); nothing here touches CHG5's open items (Confirm, authorization defect, UNKNOWN blocks).
- The existing candidate-compatibility row stays until Engineering decides to fold it into per-package targets that call the standard. That is Engineering's own Change; this PLAN does not edit workflows or `.kaal/config/`.
- No WIRE, no publication and no release authorization is requested.

## Amendment (found in the DO): two existing Cases the new target and the new Skill content touch

The DO's regression run shows two existing Cases going RED only because of this Change. Both are the consequences the CHG4 PLAN already named, made precise here, and neither Case is weakened.

- **TC310 (REQ9, recorded rehearsal bound to the shipped Skill digest).** Adding the verb changes the Skill, so its digest changes. The rule stands: the DO re-records RH1 on the new Skill, with the same method as before (four fresh agents, one per eval, only the installed Skill, assertions checked by the recorder). No Case change.
- **TC439 (CHG7, GAP22: one RH3 row per SHARES target).** REQ20 is a new target, but RH3 is the frozen definition of the rc.0 round (CHG7 is closed, ACT #4523) and must not be edited to add a target the evaluated artifact never had. TC439 is a Change Case of CHG7 and, by its own header, dies with CHG7. This amendment retires it: the Case file is removed; GAP22's document stays as history. RH3's definition, freeze and run record are unchanged.

## Risks

- The three checks must stay few. More checks (for example help content) would read wording and become target-specific; they are out until two capabilities need them.
- The run records are the one new shape; it is the same pair `interpretRun` already takes, extended to three named runs, so no new schema name is introduced.

## Out of scope

The consumer side: running the invocations, the per-package configuration, the CI row. Release, tag, publish.
