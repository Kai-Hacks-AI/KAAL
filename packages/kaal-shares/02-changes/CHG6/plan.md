# PLAN - kaal-shares CHG6: solution Cases move out of the Changes

## Why

The Owner's rule: change Cases and solution Cases are distinct. A Change holds change Cases (gaps, blocks) and dies with the Change; solution Cases verify the requirements and live beside their target in the solution tree. SHARES kept its requirement documents and their Cases inside `02-changes/CHG1` to `CHG4` (`11-requirements/`). Engineering's whole-folder test scopes (CHG26 amendment 5, #4436) run everything under the changes folder as `test:changes`, and the KAAL shares workflow's strict `verify shares` row will exclude that folder, so these solution Cases would stop being run as regression.

## What

No new requirement, capability or runtime change. One layout move, in one DO:

- `02-changes/CHG1..4/11-requirements/REQn.md` and `NFR1.md` move to `11-requirements/` (flat, same names).
- Each Case moves beside its target: `REQn-<name>.test.ts` next to `REQn.md`. File contents and Case guids are unchanged; `verifies` keeps pointing at the same requirement guids.
- The three `support.ts` files (CHG1 to CHG4) become one `11-requirements/support.ts` (built-root lookup, Skill folder, eval files). Behaviour is unchanged.
- The per-Change `requirements.md` and `plan.md` stay in their Change as history, with links to the moved files updated. The Change Cases (`gaps/`, `blocks/`) stay, and their imports of `support.ts` point at the new place.
- `AGENTS.md`, `README.md` and `14-operations/release-readiness.md` references to the old Case paths are updated. Rehearsal records (`20-learnings`) are untouched.

## Current and target

| Gap | Current (main) | Target | Case |
|---|---|---|---|
| [GAP21](gaps/GAP21-solution-cases-in-changes.md) | Requirements and Cases live in four Change folders. | They live in `11-requirements/`, each Case beside its target. | TC437 (change) |

| Block | Need | Case |
|---|---|---|
| [BLK1](blocks/BLK1-chg4-on-main.md) | CHG4 is on main, so one move carries all four Changes. | TC438 |

TC437 and TC438 are RED today. The existing solution Cases (TC301..TC436 and the NFR) must stay GREEN before and after the move: they are the regression proof that nothing but the path changed.

## Where

`packages/kaal-shares` only. The shipped tarball holds `AGENTS.md` and `skills/`, so the move changes neither the package digest nor the RH1 record. It does not touch the promotion of CHG4.

## Dependencies and risks

- BLK1: the DO waits for CHG4 on main. The order agreed with Kai on 8 Dec is: the GUIDES helper fix, then SHARES CHG4 promotes alone (collector `kaal-shares-chg4`), then GUIDES CHG6. The joint promotion #4358 is superseded by that order. The PLAN can land before it, and the DO can be prepared stacked on the CHG4 collector tip.
- Case ids and guids unchanged, so other packages that read the SHARES Observer report (GUIDES) see the same Cases. The report's file paths change; nothing is keyed on them.
- The move should be a pure rename (git detects it) plus import-path edits; the DO shows `git diff -M` as evidence and runs the full SHARES Case set before and after.
- This PLAN states a layout rule it does not own. If PACKAGES or LEARNS later define the solution tree differently, the DO follows that standard.

## Out of scope

Running the Antigravity evaluation, CHG5 release steps, the KAAL shares workflow (Engineering), WIRE and npm publication. None is authorized by this PLAN.

## Amendment note (review)

The first version of this PLAN reached the collector by a direct push, not through a PR, which broke the rule that every PLAN goes first as a reviewed PR. This amendment PR is the review surface: it carries the order change above (the joint promotion is replaced by a solo CHG4 promotion followed by GUIDES CHG6) and asks for review of the whole PLAN text on the collector. Kai accepted the PLAN as pushed; the review of its content is still open.
