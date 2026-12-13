# ACT - Engineering CHG55: the route check explains itself

This retrospective covers [CHG55](../../../../../../../engineering/.kaal/02-changes/CHG55/plan.md): PLAN [#5029](https://github.com/Kai-Hacks-AI/KAAL/pull/5029) and DO [#5032](https://github.com/Kai-Hacks-AI/KAAL/pull/5032). A failed `route` left the reader to work out which route the paths follow and what to do next. Now `route-line.sh` reads what the RELEASES command already returns (`detail.paths`) and writes, below the unchanged verdict line, a `route | paths` table, one line saying which branch a single failing route belongs on, a split instruction with counts when two or more routes travel together, and `start governing: add <folder>/.kaal/config/release.conf` for folders no config covers (a hint, never a failure). Per-path detail goes to the job log and the `result` output gains `routes` and `ungoverned`. TC655 to TC658 are GREEN 10/10. Nothing is installed: one WIRE of the corrected `.github/scripts/route-line.sh` needs Kai's own go. CHG56 changes the same script and lands separately.

## Liked

- The data was already in the package's result, so no RELEASES change and no block was needed; Engineering presents, RELEASES judges. The CPO's alignment note says the same: one envelope, one complete route, SYNC separate.
- Kai's four-outcome list (one route PASS, one route FAIL, mixed FAIL, ungoverned hint) became the Cases directly.

## Learned

- A summary that explains must never decide: the verdict line, the exit status and the reasons stayed byte-identical to the package's, and a Case states it.
- The first test of the ungoverned hint failed because the hint text contains `.kaal/`, which matched my own "no route named" pattern. A Case about wording must match what it forbids, not a substring of the place it names.

## Lacked

- No run of the row on a real pull request: TC655 to TC658 run the script against the real command, not the workflow. The WIRE and a refused pull request are the witness.
- The `routes` and `ungoverned` fields of `result` are new and have no consumer yet.

## Longed For

One WIRE of the changed `route-line.sh` with Kai's go on its exact PR (after CHG56's DO, whichever lands first carries the other's change), then a mixed pull request as the witness. Later, a second-stage `delegate` for `02-plans` and the eval route live in the package confs.

## Closed

The Change is closed on its collector `kaal/engineering/route-summary`. Nothing is claimed about `main` before the promotion.
