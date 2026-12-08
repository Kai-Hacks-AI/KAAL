# ACT - SHARES CHG4, the Skill carries its own command and library

This retrospective covers [SHARES CHG4](../../../../../../../packages/kaal-shares/02-changes/CHG4/plan.md): the PLAN [#4255](https://github.com/Kai-Hacks-AI/KAAL/pull/4255) with its amendments [#4265](https://github.com/Kai-Hacks-AI/KAAL/pull/4265) (type declarations), [#4286](https://github.com/Kai-Hacks-AI/KAAL/pull/4286) (no file handling), [#4290](https://github.com/Kai-Hacks-AI/KAAL/pull/4290) (LASER evals layout), [#4320](https://github.com/Kai-Hacks-AI/KAAL/pull/4320) (self-check interface), [#4325](https://github.com/Kai-Hacks-AI/KAAL/pull/4325) (`verify self`, `verify result`), [#4337](https://github.com/Kai-Hacks-AI/KAAL/pull/4337) (Case alignment) and [#4343](https://github.com/Kai-Hacks-AI/KAAL/pull/4343) (Case identity), the freshness SYNC [#4327](https://github.com/Kai-Hacks-AI/KAAL/pull/4327), and the approved DO [#4338](https://github.com/Kai-Hacks-AI/KAAL/pull/4338). The Owner decided the Skill carries its scripts (12-07), that SHARES does no file handling, that a command that tests is `verify`, and that SHARES CHG4 and GUIDES CHG6 are promoted together (12-08). Nothing here claims anything about `main`.

## Liked

The Owner's decisions arrived as small amendments, each reviewed before the DO touched the Case it changed, so the DO had no surprise requirement. The CPO's reviews found real defects: a self-check report that identified a Case by the requirement it verifies, and a Case (TC319) that checked only that keys were guid-shaped, so it could not have seen that. The fix was checked both ways against real Pick outputs: the strengthened Case fails on the defective build and passes on the fixed one. A damaged-library fixture proved that the self-check reports a reported FAIL, a reported UNKNOWN or a failed invocation, and that the command takes its exit code from its own table, not from the library under test.

## Learned

- A Case written before a later amendment goes stale. TC313, TC315 and TC430 still called the retired `check <file>`, and TC315 scanned every JavaScript file under `skills/`, including the evals' sample command that reads a file on purpose. Starting the DO found it, and a narrow amendment fixed it before any code changed. Cases of an earlier amendment should be re-read whenever a later amendment renames or removes what they use.
- A green check can be vacuous. `verify kaal-guides` was green on the DO PR only because every step after the selection step was skipped (the PR does not touch GUIDES). Run by hand, the workflow's compile step for SHARES (`tsc -p tsconfig.json --outDir dist`) fails on the DO tree with `TS18003`. Evidence has to show the check ran on the artifact it claims to test.
- Moving all TypeScript into the Skill breaks every consumer that compiles SHARES from source into `dist/`: the GUIDES workflow, the HOSTS workflow source, and every user of `kaal-shares check` (GUIDES TC7 and fixtures, REVIEWS support, BOOTS docs). Pick of the package works and is the route. Each consumer moves in its own Change, and the promotion waits for GUIDES CHG6.
- Hosting the self-check Cases in the Skill needed no file handling: Node's own test runner finds them by names the command lists, a missing Case is a file-level failure the command reads as UNKNOWN (not-run), and an assertion failure is RED.
- RH1 binds the recorded rehearsal to the exact Skill digest (TC310), so it had to be re-recorded twice in this Change: once after the move and once after the Case identity fix changed the shipped command. A recorded run is evidence of one exact build; every change to the Skill folder needs a new recording.

## Lacked

- No Engineering build of SHARES by Pick yet: the GUIDES workflow still compiles it with `tsc`, and no workflow had run on the new SHARES artifact when the DO merged.
- Execution evidence is the recorder's local run against a real Pick output (44 Cases GREEN), not a CI run of the SHARES Cases on the collector. The CPO did not inspect the execution reports independently.
- RH1 is one fresh Sonnet agent per eval (N=1), Skill only; the rc.0 independent evaluation of the exact tarball by Antigravity is still to come (CHG5 BLK8).
- The pinned SHARES tarball in the RH2 run spec is the pre-CHG4 build.

## Longed For

GUIDES CHG6 adopting `verify result` and its Pick workflow, then the joint promotion with this Change. A SHARES tarball built by Pick from the promoted source, the independent evaluation of that exact artifact, and the Owner's authorization before any publication. A Case that checks consumers still calling the retired verb, so the next verb change is found by a Case and not by a RED run.

## Handed over

- Promoting: SHARES CHG4 and GUIDES CHG6 ([#4348](https://github.com/Kai-Hacks-AI/KAAL/pull/4348)) go to `main` together, as one step (Owner, 12-08), after the integration evidence and the GUIDES workflow WIRE. No promotion or publication is authorized by this ACT.
- Engineering: build SHARES with Pick (`kaal-packages pick packages/kaal-shares`; its output root holds `skills/kaal-shares` and `package.json`) in the GUIDES workflow and the HOSTS workflow source, replacing `tsc -p tsconfig.json --outDir dist`; the WIRE needs the Owner's separate go. HOSTS CHG12 removes its SHARES dependency.
- GUIDES, REVIEWS, BOOTS: move from `kaal-shares check <file>` to `kaal-shares verify result` on standard input, each in its own Change. A consumer's vendored tarball keeps working until it refreshes.
- SHARES: CHG5 (the rc.0 release PLAN) continues: Pick, Pack, the independent Antigravity evaluation of the exact tarball with its run committed by the evaluator, Owner authorization of the exact artifact, tag, manual publish, Confirm.

## Closed

The Change is closed on its collector. It is not promoted: the joint promotion with GUIDES CHG6 is the Promoting step. No WIRE, ruleset change or npmjs publication was done.
