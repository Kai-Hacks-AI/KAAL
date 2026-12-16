# ACT - kaal-releases CHG11: a route config below a `.kaal` folder, and a SYNC into a collector

This retrospective covers [CHG11](../../../../../../../packages/kaal-releases/02-changes/CHG11/plan.md): the PLAN [#5030](https://github.com/Kai-Hacks-AI/KAAL/pull/5030) and the DO [#5054](https://github.com/Kai-Hacks-AI/KAAL/pull/5054), both on main. Evidence stays in the Cases and the DO record, not in this file.

## Liked

Engineering found the two needs by running the real command and handed them over as blocks with a RED Case each, so the PLAN was small and the answer could be judged against the same shape. The Owner's choice of discovery over `delegate` kept the change to one rule.

## Learned

- A PLAN that brought a third gap (an empty SYNC passing) was wrong to weaken UNKNOWN: the CPO held it, and the command stays UNKNOWN for no path, also with `--sync`; Engineering handles a proven no-op. A false PASS for missing evidence is the thing to refuse in the PLAN, not in review.
- Where a mixed delivery rides a SYNC, the reservation guards what ships through a step, so an explicit SYNC is simply not subject to it; the guards (non-SYNC mixed delivery, SYNC into main, a path with no SYNC route) are what keep that safe.
- I could push only to the one designated branch, so two PLANs could not be open at once; I planned them in sequence and kept the second local until the first merged.

## Lacked

The Engineering sources (package confs, the ACT-folder confs) and their WIRE are still to come, each with the Owner's go, so nothing yet governs the retrospective folders. BLK3 (a step that names exactly one segment) is Engineering's prototype and not answered here.

## Longed For

A way to open several small PLANs from one session without serialising them.

## Closed

CHG11 is closed. The debt markers in the approved `plan.md` name TC28 and TC29, now GREEN; they die with the Change. No WIRE, ruleset, tag or publication.
