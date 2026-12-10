# ACT - GUIDES CHG5, GUIDES in TypeScript

This retrospective closes CHG5 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4319](https://github.com/Kai-Hacks-AI/KAAL/pull/4319), the freshness SYNC [#4393](https://github.com/Kai-Hacks-AI/KAAL/pull/4393) and the DO [#4396](https://github.com/Kai-Hacks-AI/KAAL/pull/4396), all on the CHG5 collector. Nothing is published and nothing is claimed about main before the promotion. Evidence stays in the Cases, not in this file.

## Liked

The move changed one thing at a time. The existing behavioural Cases were kept and pointed at the built package, so a regression would have shown at once, and none did. PACKAGES' declared Skill build already compiled TypeScript inside a Skill, so GUIDES needed a declaration and a small type file, not new machinery. The CPO's reviews named one condition each, so the rounds stayed short.

## Learned

A red `verify kaal-guides` on a SYNC was the PLAN's own RED Cases, not a fault of the SYNC: replaying the job's steps at that head showed four RED Cases (TC19 to TC22), and the DO turned them GREEN. The check read FAIL before the DO and UNKNOWN after it. A Dependency Review failure on the SYNC was legacy `cross-spawn` in files main already carries. Resolving the suite and its reporter by the running file's own extension keeps one command valid from source and from the built package. A bundled library without types is declared by the consumer for the calls it uses, as BOOTS does.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| The three block Cases (CHG3 BLK1, CHG4 BLK1, CHG5 BLK1 / TC23) | UNKNOWN | A complete Observer report bound to a commit on main; judged at promotion. |
| The test helper builds the package through a repo-relative path to PACKAGES | UNKNOWN | The CPO's condition: remove that dependency before a standalone GUIDES workflow. It is its own item, not part of this Change. |
| The built package runs and verifies Skills when installed, not only from Pick's `dist` | UNKNOWN | CHG7 (place and self build and test) and CHG8 (`verify self`). |
| Wiring (the KAAL guides workflow, Git hook, CI) | UNKNOWN | A separate Engineering Change that needs the Owner's go. |
| The eval step of the packed GUIDES artifact | UNKNOWN | An eval by whichever evaluator Kai chooses; not started and not authorised. |

## Longed For

Promotion of the collector to main after the joint promotion #4358 (on HOLD) and a SYNC with this work, then CHG7 and CHG8 on top of TypeScript, and the `20-learning` to `20-learnings` rename under PACKAGES' structure alignment.
