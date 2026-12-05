# PLAN - kaal-controls CHG3: check the planned RED

## Why

A Change opens its work RED on purpose: the Cases that verify its gaps and blocks fail until the DO. TESTS observes each Case as GREEN, RED or UNKNOWN. Nothing yet says which of those REDs were planned. Kai (5 Dec): TESTS verifies, CONTROLS checks, and the planned RED is derived from the open Changes' gap and block Cases, never kept as a hand-written list. CHANGES and PLANS only declare the gaps and blocks.

## What

One more rule kind for the `kaal-controls check <rule> <report>` command of CHG1:

```json
{ "schema": "kaal-controls/planned-red@1", "phase": "plan", "changes": ["<folder of open Changes>"] }
```

The paths are relative to the rule file. The report is the TESTS Observer report (`kaal-tests/observer@1`).

1. **Derive.** A PLAN adds Cases for its blocks, gaps, intent, requirements (functional and non-functional) and architecture, so all of them can be planned RED. A Case is planned when an open Change added or targets it: it `verifies` a gap or a block of that Change, or it verifies a target (intent, requirement, architecture or other) that a gap of that Change names in `targets`. Everything is found by `guid` from content. An open Change is one whose folder exists; a Change dies with its folder.
2. **Judge.** The rule names the phase, `plan` or `do`. Against the report:
   - FAIL: a RED Case that is not planned (finding `unplanned-red`); in the plan phase also a planned Case that is GREEN (finding `planned-green`): the named gap is invalid or the Case inadequate, so refine before the DO. A failure established by itself (a Case reported RED and executed) is never masked by an unrelated UNKNOWN Case or an incomplete run.
   - PASS: valid and complete report, no unplanned RED, and in the plan phase every planned Case RED. In the do phase a planned Case may be RED or GREEN: turning GREEN is progress, not a finding.
   - UNKNOWN: otherwise: an incomplete or foreign report, a planned Case missing from it, a Case that is UNKNOWN, an unreadable Change folder, or an unknown phase, with no established failure. UNKNOWN is never PASS.
3. **Result.** SHARES `kaal-shares/result@1`, restated nowhere; the planned Cases and the findings go in the opaque `detail`. Exit codes and help are SHARES's.

Only the planned kind is wanted. Accepted, known and regression lists are out of scope.

## Where

`packages/kaal-controls`, in the sources CHG1 delivers (`13-source`). The check reads the report and the Change folders and nothing else: no TESTS import, no Git, no GitHub, no OS command. Where the report comes from and where the check runs are the consumer's composition.

## Prior art

Ported where it fits: from `judgeRedRatchet`, the reading of the Observer states (RED, GREEN, UNKNOWN) and the rule that UNKNOWN is never PASS; an absent listed Case and an incomplete run stay UNKNOWN. Changed on purpose: the legacy judge answered UNKNOWN first, so any incomplete run or UNKNOWN Case hid a RED. Here an established unplanned RED (a Case reported RED and executed) is FAIL whatever else is UNKNOWN, and UNKNOWN is kept for what cannot be judged. Not ported: the hand-kept red list (`red-list.md`, `red-list.mjs`), and the list-lifecycle diffing of `kaal-change/lib/planned-red.mjs`, which exists only because that list is hand-kept; its notion of a phase survives as the rule's `phase` (`plan` or `do`).

## Blocks

BLK1 SHARES result contract; BLK2 TESTS Observer report; BLK3 TESTS Case standard (`verifies` in frontmatter); BLK4 CHANGES Change container; BLK5 PLANS declares gaps and blocks only; BLK6 Engineering observes the Cases in CI and supplies report and folders. BLK5 and BLK6 name no supplier Case yet, so they are UNKNOWN until the suppliers confirm one. The wiring of the check into the `KAAL tests` CI gate is a separate WIRE and needs Kai's go; this Change does not do it.

## Requirements and Cases

[10-intent](10-intent/intent.md); REQ1 to REQ6 in [11-requirements](11-requirements/), each with an executable target Case through the public interface; GAP1 to GAP6 in [gaps/](gaps/), each with its own Case on its own fixtures. All are RED today. The Change is blocked as a whole while a block Case is not GREEN.

## Out of scope

Implementation, the CI wiring (WIRE), accepted, known and regression lists, and any change in the TESTS, CHANGES, PLANS or Engineering folders.
