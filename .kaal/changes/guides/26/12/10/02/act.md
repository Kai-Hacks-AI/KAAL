# ACT - GUIDES CHG11, the first-publication runbook standard

This retrospective closes CHG11 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4556](https://github.com/Kai-Hacks-AI/KAAL/pull/4556) with its amendments and the DO [#4646](https://github.com/Kai-Hacks-AI/KAAL/pull/4646), on a collector cut from main. Nothing is published, wired or configured.

## Liked

Waiting for the contracts was right. Engineering CHG30 and PACKAGES CHG28 landed first, so the template and the runbook copy no invented field, and RELEASES' `02-releases` place replaced my first guess before any file existed. The review pushed the standard to say what a stage and a Confirm can actually establish, and not more.

## Learned

"Manual" had to be defined: a locally initiated npm command, with its verbatim response as the receipt evidence, and an independent Confirm. Running Ship to manufacture a receipt would be a second publication. Block evidence for a Change whose suppliers are on main can be produced on the spot with `kaal-tests observe <guid> <package>` at a main commit, then bound to that commit.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| The file name `npm-response.txt` | GUIDES' proposal; nothing on main names one | PACKAGES and RELEASES to name or rename it |
| The CI workflow supplies no report for TC46 and TC47 | UNKNOWN (red) in CI | not needed once the Change is closed; the Cases die with it |
| The first real manual publication under this runbook | not yet run | the next new package, and the Owner's go |

## Longed For

Promotion of this collector to main. Then CHG8 (`verify self`) and the rc.1 PLAN that blocks release until SHARES' authoritative declarations replace the local ones.
