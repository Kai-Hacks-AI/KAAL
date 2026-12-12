# ACT - Engineering CHG49: the route row passes --sync when Git shows the head is a SYNC

This retrospective covers [CHG49](../../../../../../../engineering/.kaal/02-changes/CHG49/plan.md): PLAN [#4929](https://github.com/Kai-Hacks-AI/KAAL/pull/4929), SYNC [#4946](https://github.com/Kai-Hacks-AI/KAAL/pull/4946), amendments [#4969](https://github.com/Kai-Hacks-AI/KAAL/pull/4969) and [#4973](https://github.com/Kai-Hacks-AI/KAAL/pull/4973), DO [#4966](https://github.com/Kai-Hacks-AI/KAAL/pull/4966) and the comment correction [#4987](https://github.com/Kai-Hacks-AI/KAAL/pull/4987). The `route` row never told `route-line.sh` that a pull request is a SYNC, so a collector taking main in read as `<head branch> -> <collector>` and failed as a delivery. Now `engineering/13-source/github/scripts/sync-fact.sh` answers identity from Git alone (two parents, the first is the base tip, the second is main or an ancestor of it) and then purity (`pure`, or `resolved (<paths>)`, information only); `route-line.sh` takes `--sync`; and the source `kaal-releases.yml` passes `--sync` on identity, reports a resolution in a notice and the step summary, and fails the row UNKNOWN when Git cannot answer. TC639 is GREEN 3/3 and TC640 GREEN 11/11, CHG46's TC634 to TC636 stay GREEN. Nothing is installed: the WIRE (`.github/scripts/sync-fact.sh`, the changed `route-line.sh`, the corrected `kaal-releases.yml`) is a separate step with Kai's own go.

## Liked

- The CPO hold found two real flaws before they reached `.github`: Git execution failures read as a proven "no", and a SYNC defined by its proof of purity. Each was fixed through a narrow PLAN amendment with RED Cases, not inside the DO.
- Kai's rule settled the design in one line: main to a collector is a SYNC, a collector to main is a promotion judged by route; no route judgement in both directions.

## Learned

- Operation identity and proof of a property are different facts: a SYNC is identified by its parents, and whether it added anything is information about it, not its definition. #4968, a SYNC with one conflict resolved to main's version, was the witness.
- A Git command's exit code has three meanings, not two: success, "no" (exit 1 for `merge-base --is-ancestor` and `merge-tree`) and failure. Only the first two are answers; a failure is UNKNOWN. A Test Case can fake the failure with a stub `git` that exits 128 for one subcommand and delegates the rest, so the environment is faked and the behaviour is not.
- A SYNC pull request targets a collector, where there is no merge queue and `route` is not required; the queue and the required row exist only on main, so `--sync` only changes the row on a collector pull request.

## Lacked

- No run of the row on a real SYNC pull request yet: TC639 and TC640 run the scripts, not the workflow. The WIRE and a SYNC pull request on a collector are the witness; until then enforcement is not demonstrated.
- The `sync-fact.sh` exit contract (0, 1, 2) lives in a comment and the Cases, not in a standard; the route row's reading of it is the only consumer today.

## Longed For

Promotion, then one WIRE of the three files with Kai's own go on its exact PR, and a SYNC pull request on a collector as the witness. A later Change can retire the old script copies after the workflows switch to `.github/scripts/`.

## Closed

The Change is closed on its collector `kaal/engineering/route-sync-fact`. Nothing is claimed about `main` before the promotion.
