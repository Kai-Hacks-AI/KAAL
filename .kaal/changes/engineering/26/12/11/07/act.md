# ACT - Engineering CHG55: the route check explains itself

This retrospective covers [CHG55](../../../../../../../engineering/.kaal/02-changes/CHG55/plan.md): PLAN [#5029](https://github.com/Kai-Hacks-AI/KAAL/pull/5029), DO [#5032](https://github.com/Kai-Hacks-AI/KAAL/pull/5032), amendments [#5075](https://github.com/Kai-Hacks-AI/KAAL/pull/5075) and [#5076](https://github.com/Kai-Hacks-AI/KAAL/pull/5076), and corrective DO [#5079](https://github.com/Kai-Hacks-AI/KAAL/pull/5079). A failed `route` left the reader to work out which route the paths follow and what to do next. Now `route-line.sh` reads what the RELEASES command already returns (`detail.paths`) and writes, below the unchanged verdict line, a `route | paths` table, one line saying which branch a single failing route belongs on, a split instruction with counts when two or more routes travel together, and `start governing: add <folder>/.kaal/config/release.conf` for folders no config covers (a hint, never a failure). Per-path detail goes to the job log and the `result` output gains `routes` and `ungoverned`. TC655 to TC658 are GREEN 10/10; with the corrective DO and the amended Cases (TC656, TC674) the 15 CHG55 Cases are GREEN, and 61/61 together with the CHG41/45/49/56 regression on main plus the collector. Nothing is installed: one WIRE of the corrected `.github/scripts/route-line.sh` needs Kai's own go. CHG56 changes the same script and lands separately.

## Liked

- The data was already in the package's result, so no RELEASES change and no block was needed; Engineering presents, RELEASES judges. The CPO's alignment note says the same: one envelope, one complete route, SYNC separate.
- Kai's four-outcome list (one route PASS, one route FAIL, mixed FAIL, ungoverned hint) became the Cases directly.

## Learned

- A summary that explains must never decide: the verdict line, the exit status and the reasons stayed byte-identical to the package's, and a Case states it.
- The first test of the ungoverned hint failed because the hint text contains `.kaal/`, which matched my own "no route named" pattern. A Case about wording must match what it forbids, not a substring of the place it names.
- The first DO grouped paths by comparing route values as they came. RELEASES CHG12 defines a delivery by the complete set of routes, so two folders with equivalent confs written in a different order must be one group, also on FAIL, and the route shown must be the package's own `detail.routes` string. The CPO's review found this before the promotion; the Cases (GAP5, TC674) were strengthened by amendment first, then the script was corrected: 3 of 15 Cases RED and 12 GREEN without the fix, 15/15 GREEN with it.
- A pipe inside a Markdown table cell breaks the row: the route text is now escaped (`\|`).
- A squash merge kept only the first commit of amendment #5075 and lost the second (the TC656 loosening); a combined run of main plus the collector showed it. Run the combined tree before trusting a merged amendment.

## Lacked

- No run of the row on a real pull request: TC655 to TC658 run the script against the real command, not the workflow. The WIRE and a refused pull request are the witness.
- The `routes` and `ungoverned` fields of `result` are new and have no consumer yet.

## Longed For

One WIRE of the changed `route-line.sh` with Kai's go on its exact PR (after CHG56's DO, whichever lands first carries the other's change), then a mixed pull request as the witness. Later, a second-stage `delegate` for `02-plans` and the eval route live in the package confs.

## Closed

The Change is closed on its collector `kaal/engineering/route-summary`. Nothing is claimed about `main` before the promotion.
