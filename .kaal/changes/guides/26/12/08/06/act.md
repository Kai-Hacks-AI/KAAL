# ACT - GUIDES CHG6, GUIDES adopts SHARES `verify result`

This retrospective closes CHG6 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4500](https://github.com/Kai-Hacks-AI/KAAL/pull/4500), its amendment [#4509](https://github.com/Kai-Hacks-AI/KAAL/pull/4509) and the DO [#4520](https://github.com/Kai-Hacks-AI/KAAL/pull/4520), all on a collector cut from main after SHARES CHG4 (#4495) and GUIDES CHG10 (#4484). It is promoted on its own. Nothing is published. Evidence stays in the Cases, not in this file.

## Liked

The expand-and-contract worked. CHG10 let main hold GUIDES with either SHARES, SHARES CHG4 promoted alone, and this Change removed the fallback afterwards, so main was never between two states that could not work together. The vendored SHARES is the artifact PACKAGES Picked and Packed from main, and its digests are in the DO record.

## Learned

Deleting a fallback needs its own RED Case: TC44 was added by a narrow amendment before the DO, and CHG10's one Case that asserted the fallback was retired by the same amendment. A joint promotion was withdrawn in favour of this order after Kai asked for main not to break. Later PRs that merge main into a collector read RED on `verify kaal-guides` when the workflow packs SHARES from an older base; that is a workflow matter, reported to Engineering.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| The CHG3 and CHG4 block Cases | UNKNOWN | Complete Observer reports bound to a commit; the promotion PR's own run supplies them. No waiver. |
| CHG5 (TypeScript) on this collector | UNKNOWN | CHG5 inherits this Change through the CHG7 collector's convergence, with `command.ts` carrying the contract step; not part of this Change. |
| Wiring, publication, eval of the packed artifact | UNKNOWN | Separate Engineering Changes and the evaluator Kai chooses; not authorised. |

## Longed For

The promotion of this collector to main on its own, then CHG8 (`verify self`), which waits for the SHARES artifact on main (now there), and the rc.1 PLAN that blocks release until authoritative SHARES declarations replace the local ones.
