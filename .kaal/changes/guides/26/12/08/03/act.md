# ACT - GUIDES CHG9, the eval standard

This retrospective closes CHG9 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4465](https://github.com/Kai-Hacks-AI/KAAL/pull/4465), its amendment [#4479](https://github.com/Kai-Hacks-AI/KAAL/pull/4479) and the DO [#4473](https://github.com/Kai-Hacks-AI/KAAL/pull/4473), all on the CHG9 collector. Nothing is published, no eval has been run and none is authorised. Evidence stays in the Cases, not in this file.

## Liked

One shared change took everything the first real eval taught (HOSTS RH1): two files and a marker, the pilot with a reference solution, assertions that quote the prompt, and a command that judges the folder instead of a habit. The CPO's reviews were specific: PASS means structure and consistency of evidence, not the evaluator's judgement (a Case keeps adverse outcomes passing), and a run is judged for the evidence it holds, not for `complete: true`.

## Learned

The first DO checked a flag and a self-declared `MATCH`; the review showed that a check which accepts words as evidence is not a check. The amendment went first because a requirement and its Cases changed, and the DO followed it: a cell per arm and task, reconciled counts, digest values equal to the pinned ones. Missing or empty evidence is UNKNOWN and a contradiction is FAIL, so a missing run shows as RED or UNKNOWN to a Case that verifies the marker's guid. The evaluating reference had to be rewritten, not appended to: an older instruction (`definition.json`, `with_skill`) beside the new standard is a contradiction.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| Timing semantic validation | UNKNOWN | `timing.json` must be a non-empty object; its content (durations, token counts) is not validated. A narrow Change if wanted. |
| `verify eval` has never judged a real eval | UNKNOWN | A real definition: GUIDES' own eval for its packed artifact, raised as its own Change with a pilot (REQ10's first user). Not started, not authorised. |
| The eval is run by whichever evaluator the Owner chooses | UNKNOWN | An evaluator and a go; nothing here names one. |
| HOSTS RH1 is in the old shape | UNKNOWN | HOSTS converts it when it next touches it. |
| The three block Cases (CHG3 BLK1, CHG4 BLK1) | UNKNOWN | A complete Observer report bound to a commit on main; judged at promotion. |

## Longed For

Promotion of this collector to main after CHG10 and the joint order agreed with SHARES, GUIDES' own eval definition on branch `eval/guides`, and the Skill's `references/` linked from the package README so the standard is found by people as well as agents.
