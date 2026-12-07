# PLAN - kaal-controls CHG3: check the planned debt

## Why

A Change opens its work RED on purpose: the Cases that verify its gaps and blocks fail until the DO. TESTS observes each Case as GREEN, RED or UNKNOWN. Nothing yet says which of those REDs were planned. Kai (5 Dec): TESTS verifies, CONTROLS checks, and the planned RED comes from the open Changes' gap and block Cases, never from a hand-written list in CONTROLS. CHANGES and PLANS only declare the gaps and blocks; the consumer turns them into the list that CONTROLS checks (Kai, 7 Dec: the plain list). The concept is named debt, and planned is its first kind.

## What

The planned kind of the `check debt` strategy of `kaal-controls check <name> <rule.json> <report.json>` (Kai, 7 Dec: strategies are CONTROLS's `check <name>` with a rule file per consumer; the `<kind>-red` concept is named debt, whose kinds are planned, known, accepted and regression). CHG3 delivers the planned kind only:

```json
{ "schema": "kaal-controls/debt@1", "kind": "planned", "phase": "plan", "planned": ["<Case guid>"] }
```

The report is the TESTS Observer report (`kaal-tests/observer@1`). `planned` is a plain list of the guids of the Cases whose RED is allowed (Kai, 7 Dec: the plain list). CONTROLS reads no CHANGES, PLANS or TESTS layout: the consumer (Engineering) assembles the list from the open Changes' gaps, blocks and targets. A PLAN adds Cases for its blocks, gaps, intent, requirements (functional and non-functional) and architecture, so all of them can be planned RED.

**Consumer obligation.** The consumer derives `planned` from the open Changes' gaps, blocks and targets, never from an arbitrary exception list, and removes a Case from the list when its Change closes (the Change leaves at its ACT). CONTROLS cannot judge this, because it reads no layout; the obligation is documented in the command's help and Skill, and Engineering's integration of `check debt` is where it is met and where it is traced.

Every debt has an owner and an exit. For the planned kind the owner is the open Change and the exit is its DO: the Change leaves at its ACT and its Cases leave the list the consumer assembles.

1. **Judge.** The rule names the phase, `plan` or `do`. Against the report:
   - FAIL: a RED Case that the list does not name (finding `unrecorded-red`); in the plan phase also a planned Case that is GREEN (finding `stale`): the debt is already repaid and still recorded (stale), the gap is invalid or the Case inadequate, so refine before the DO. A failure established by itself (a Case reported RED and executed) is never masked by an unrelated UNKNOWN Case or an incomplete run.
   - PASS: valid and complete report, no unrecorded RED, and in the plan phase every planned Case RED. In the do phase a planned Case may be RED or GREEN: turning GREEN is repayment, not a finding.
   - UNKNOWN: otherwise: an incomplete or foreign report, a planned Case missing from it, a Case that is UNKNOWN, a `planned` that is no list of guids, or a kind or phase the check does not know, with no established failure. UNKNOWN is never PASS.
2. **Result.** SHARES `kaal-shares/result@1`, restated nowhere; the kind, the planned Cases and the findings go in the opaque `detail`. Exit codes and help are SHARES's.

Only the planned kind is built here. Known (a Defect, from DETECTS), accepted (only shrinks) and regression (a deliberate break at a release) are further kinds of the same strategy, each its own Change.

## Where

`packages/kaal-controls`, in the sources CHG1 delivers (`13-source`). The check reads the report and the rule and nothing else: no TESTS, CHANGES or PLANS import or layout, no Git, no GitHub, no OS command. Where the report comes from and where the check runs are the consumer's composition.

## Prior art

Ported where it fits: from `judgeRedRatchet`, the reading of the Observer states (RED, GREEN, UNKNOWN) and the rule that UNKNOWN is never PASS; an absent listed Case and an incomplete run stay UNKNOWN. Changed on purpose: the legacy judge answered UNKNOWN first, so any incomplete run or UNKNOWN Case hid a RED. Here an established unplanned RED (a Case reported RED and executed) is FAIL whatever else is UNKNOWN, and UNKNOWN is kept for what cannot be judged. Not ported: the hand-kept red list (`red-list.md`, `red-list.mjs`) as CONTROLS's own state, and the list-lifecycle diffing of `kaal-change/lib/planned-red.mjs`; the list is supplied by the consumer; its notion of a phase survives as the rule's `phase` (`plan` or `do`).

## Blocks

BLK1 SHARES result contract, the only block. CONTROLS judges the supplied evidence (the Observer report `kaal-tests/observer@1` and the rule's `planned` list) against documented contracts, independently of who produces it, so no need on TESTS, CHANGES, PLANS or Engineering is declared (the earlier BLK2 to BLK6 existed only because CONTROLS read those layouts). Engineering owns the composition: it assembles `planned`, runs the observation and wires the job. The wiring of the check into the `KAAL tests` CI gate is a separate WIRE and needs Kai's go; this Change does not do it. The Change is blocked as a whole while the BLK1 Case is not GREEN.

## Requirements and Cases

[10-intent](10-intent/intent.md); REQ1 to REQ6 in [11-requirements](11-requirements/), each with an executable target Case through the public interface; GAP1 to GAP6 in [gaps/](gaps/), each with its own Case on its own fixtures. All are RED today. The Change is blocked as a whole while a block Case is not GREEN.

## Out of scope

Implementation, the CI wiring (WIRE), the known, accepted and regression kinds, and any change in the TESTS, CHANGES, PLANS or Engineering folders.
