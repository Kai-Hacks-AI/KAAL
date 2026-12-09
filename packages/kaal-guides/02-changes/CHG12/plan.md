# PLAN - retire the two old block Cases that read UNKNOWN on every GUIDES pull request

## Intent

`verify kaal-guides` reads UNKNOWN, and so red, on every GUIDES pull request because two block Cases of closed Changes check supplier evidence nothing supplies: CHG5's BLK1 (TC23) and CHG7's BLK1 (TC32). They read a supplied Observer report bound to a commit through `KAAL_OBSERVER_REPORT` and `KAAL_OBSERVED_COMMIT`, and the workflow sets neither for them. The other block Cases that read supplier evidence (CHG3's TC11, CHG4's TC16) are supplied by the workflow and are not touched.

Kai (2026-12-09): retire the old ones now; revisit what a closed Change leaves behind when CHANGES is invested in. Keeping gap Cases as footprint guards is parked for then and is not built here.

The target is [REQ8](../../11-requirements/req8.md): the evidence that GUIDES works needs nothing but GUIDES, and a run must not read UNKNOWN for evidence only another party can supply.

Under the truth model a Change Case lives in its Change and dies with it. Both Changes are closed and on main, and their evidence was accepted on #4527 (CHG7) and at CHG5's promotion. Their delivery is not in question: CHG4's command and the TypeScript move are verified by the target Cases (TC12, TC19), which stay.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-closed-block-cases-read-unknown.md) | TC23 and TC32 sit in `02-changes/CHG5/blocks/` and `02-changes/CHG7/blocks/` and read UNKNOWN whenever no report is supplied. | Both Cases and their block files are retired. The learning is kept in [retired.md](retired.md): what each checked, the guid, why it was retired, and the commit where it still lives. |

## What the DO does

- Removes `CHG5/blocks/BLK1-chg4-on-main.{md,case.test.ts}` and `CHG7/blocks/BLK1-chg5-on-collector.{md,case.test.ts}`. It keeps CHG7's `blocks/` runner files (`discover.ts`, `run-*.ts`), which are the split scripts, not Cases.
- Writes `retired.md` in this Change: per Case its id, guid, the block need it checked, why it is retired, and the last commit on main that holds it, so it is recoverable from Git. Nothing else is deleted, and the two closed PLANs stay as history.
- Changes no runner, rule, workflow or supplier. TC11 and TC16 and everything the workflow supplies are untouched.

## Case

TC48 (GAP1) reads the package: no Case file under `packages/kaal-guides` carries the guid of TC23 or TC32, `retired.md` names both guids, and the CHG7 runner files still exist. RED today: both Cases are present and `retired.md` does not exist.

## No block

Nothing here waits on another delivery. Status: not blocked.

## Scope

GUIDES only. No workflow, WIRE, ruleset, publication or eval run. The footprint-guard idea, and what CHANGES keeps of a closed Change, wait for CHANGES.
