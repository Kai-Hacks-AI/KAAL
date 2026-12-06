---
id: C1
guid: ce177c73-40ed-4afe-9670-dd375012a970
---

# PLAN - kaal-reviews rc0: run an eval setup as a review, on the PR

## Why

The baseline of 4 December ([20-learnings/baseline](../../20-learnings/baseline/eval-matrix-report.md)) was run by hand, and nothing keeps it current. Kai's idea: **PR, then eval.** While a PR is open, fresh agents run the package's frozen tasks and the result is evidence for review. After approval, the merge queue runs only what is deterministic.

An evaluation is a special case of a review, so the runner is a review runner: scope (the package at its PR head), reference (the baseline: the same tasks at an earlier revision) and criteria (the package's own targets). GUIDES owns creating eval definitions and the standard; REVIEWS owns running one. TESTS observes, CONTROLS judges, GUARDS wires: each is a need here (blocks), none is built or imported here.

This PLAN moves the held TESTS draft [#3836](https://github.com/Kai-Hacks-AI/KAAL/pull/3836) here: its roles are the blocks below. Policy stays with the consumer: following PACKAGES' consumer-owned precedent (`engineering/.kaal/config/publishing.json`), REVIEWS owns generic selectable arms and the configuration contract (REQ5), and the consumer owns its review ruleset. For KAAL, Engineering owns it (P, A and B on the PR, P only in the queue), GUARDS wires it, CONTROLS judges and TESTS observes. TESTS keeps what it owns there (observing each key row, REQ11 and REQ12).

## Current truth and intended truth

Current truth: nothing (kaal-reviews does not exist on main; the legacy `kaal-review` of the focused-review capability is a different thing and is not reused except its words scope, reference and criteria). Intended truth: [10-intent](../../10-intent/intent.md), [11-requirements](../../11-requirements/requirements.md) with the Cases beside them, [12-architecture](../../12-architecture/architecture.md), and in DO `13-source` (`skill/` and `scripts/`). This folder holds only the delta.

- [gaps/](gaps/): G2 no arms or scrubbed environment, G3 no selectable arms, G4 not shippable and Skill not evaluated. A gap declares `targets` and no status. G1, B1, B2 and B3 are removed (Amendment 2): ids are never renumbered.
- [blocks/](blocks/): B4 eval definition, B5 observer, B6 judge, B7 wirer, B8 agent runtime. Each is a dumb need that names no Case.

## Three kinds of testing

- **Current testing**: nothing on main yet, so nothing to regress.
- **Target testing**: the solution Cases, RED until delivered, verifying targets only.
- **Change testing**: one change Case per gap and per block, verifying the gap or block guid and dying with the Change.

## Smallest setup

1. **Selectable arms** (REQ5): `kaal-reviews run --arms P,A,B`, or `--config <file> --selection <name>` with a consumer-owned `kaal-reviews/config@1` file. REVIEWS has no stations and no policy.
2. **The consumer's ruleset** (not in this package): Engineering names a selection for the PR (all arms, CHECK evidence on the PR) and one for the merge queue (arm P only, deterministic). GUARDS wires them (B7), CONTROLS judges the report (B6).
3. **Rules on main**: any loosening that wiring needs is stated by B7 for Kai's design review. This PLAN authorizes no wiring and no ruleset change, and arms nothing.

## Amendment 1: block and gap Cases read observed results and execute no Case

Kai's ruling and the CPO's note on the layout amendment, consistent with the kaal-changes amendment (#3891): no Case executes another Case. The block Cases ran the supplier's Case and the gap Cases ran the target Cases. Both now read the TESTS Observer report (`kaal-tests/observer@1`, a path in `KAAL_OBSERVER_REPORT`) and this package's own Case frontmatter, and nothing else. B5's Case uses the same helper, and the placeholder report shape is replaced by TESTS' `cases`, `execution` and `complete`. The outcome is one of three, never defaulted:

- **GREEN**: the report is complete, and the supplier Case (found by its confirmed guid) or every target Case of the gap is GREEN with its execution succeeded, and every target has a Case.
- **RED**: the report is complete and a named Case is RED.
- **UNKNOWN**: there is no report, it is unreadable or incomplete, a named Case is UNKNOWN or missing from it, its execution did not succeed, a target has no Case, or the supplier guid is null (B6 to B8). UNKNOWN is never RED and never GREEN by default.

A Case cannot print UNKNOWN, so it is skipped, which an Observer reads as UNKNOWN. Supplier Case guids do not change. The helpers `supplierOutcome` (`blocks/support.ts`) and `gapOutcome` (`gaps/gap-evidence.ts`) return the outcome and the reasons. B1's Case holds a second test with fixture reports for the three outcomes.

## Amendment 2: the first slice moves to CHG2

CHG2 ([plan](../CHG2/plan.md)) delivers the first release scope: `kaal-reviews validate` (REQ1, REQ4, REQ6) with its shipping needs. Its GAP1 has the targets of this Change's G1 and tests the delta independently, and its BLK1 to BLK3 are the needs this Change had as B1 to B3. G1 (TC8) and B1 to B3 (TC12 to TC14) are therefore removed here, so that no need or gap is stated twice. The supplier-evidence fixture test of B1's Case moves to B4's Case, where the shared helper stays tested.

What remains is the deferred scope: agent arms, the scrubbed environment, the selection and the Skill's rehearsal (G2 to G4, B4 to B8). It is aligned with the independence rule (NFR1): a block is a role that a consumer composes, never an import, so B5 to B8 are met by what a consumer supplies and wires (Engineering owns the wiring, GUARDS is not a mandatory intermediary), and `run` follows the shared command contract of SHARES (CHG2 BLK4) when it is built. Agent orchestration stays out of REVIEWS until a Change asks for it. Case ids TC8 and TC12 to TC14 are retired and not reused.

## Status: BLOCKED

Open while any block Case is RED, and derived from the Case outcome, never written. No DO, no wiring and no ruleset change in this PLAN.

## Rehearsal

RH1 (an A and B run of a fixture package) is created by GUIDES' method (B4) and recorded under `20-learnings/rehearsals/RH1/` in DO. INT1's Case reads it.

## Out of scope

Creating eval definitions or the standard (GUIDES), observing, judging, wiring (see blocks), models other than the one the Wirer configures, cost and scheduling of agent runs, publishing to npmjs, rulesets, merge-queue changes.
