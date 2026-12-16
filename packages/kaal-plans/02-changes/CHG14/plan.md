---
id: PLN14
guid: e545c37b-8b2f-438b-ac1a-d1b61a153fce
---

# PLAN CHG14 - the PLANS command verifies itself and its standards

## Intent

rc.0 needs every KAAL command to answer `verify self` (SHARES REQ16: no argument, runs on the deployed capability alone, one `kaal-shares/result@1`) and `verify standard <template>`, so that a consumer such as Engineering's `KAAL plans` rows can call them without knowing PLANS. PLANS has neither. The self-check Cases must ship inside the Skill beside the command (CHG12 put the command there), so the instrument can test itself where it is installed. PLANS defines no predefined (standard) plan yet, so `verify standard` states that plainly: UNKNOWN, never PASS.

CHG14 (`change.md`) and PLN14 (`plan.md`) are two distinct artifacts with different semantics; PLANS reads no Change.

## Gaps

GAP1: the command has no `verify self`. Target REQ21, target Cases TC50 and TC51, change Case TC53.

GAP2: the command has no `verify standard`. Target REQ22, target Case TC52, change Case TC54.

## Scope

PLAN only. It adds REQ21 and REQ22, Cases TC50 to TC52 and the change Cases TC53 and TC54; they are RED until the DO, except two guards that are an ERROR before and after (`verify self` with an argument, `verify standard` with two templates). The DO adds `verify self` and `verify standard` to the one command, adds the self-check Case `13-source/skills/kaal-plans/cases/self.test.ts` (it ships with the Skill, runs on the deployed Skill alone and needs no fixture), updates the usage, `help` and the Skill text, and changes no other behaviour except that `self` and `standard` become subcommands of `verify` and are no longer read as the path of a plan file. Not in scope: any standard plan template, `ready` on a plan file, and whether Pick and Pack deliver the `cases/` folder (PACKAGES' to report; the DO observes it in a scratch copy and claims no more).

## Because

A command that can say it is operational, and say honestly that it has no standard to verify, lets the consumer compose it without guessing, and unlocks the rc.0 gate parts on deterministic verification.
