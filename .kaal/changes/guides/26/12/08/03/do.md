# DO - The GUIDES eval standard

The DO is on the merged PLAN [#4465](https://github.com/Kai-Hacks-AI/KAAL/pull/4465) and its amendment [#4479](https://github.com/Kai-Hacks-AI/KAAL/pull/4479). No eval is run and none is authorised.

## What changed

`kaal-guides verify eval <location>` judges one eval folder (rules in `scripts/eval-rules.ts`, the same SHARES result as `verify skill`, with the marker's `id` and `guid` in `detail`): two files and a marker, assertions asked for by the prompt, tasks piloted, run setup in `evals.json`, runs judged for the evidence they hold (each expected arm and task has a non-empty grading and timing, the run a benchmark, counts reconcile, the digest values equal the pinned ones; missing or empty evidence is UNKNOWN, a contradiction is FAIL). PASS is structural conformity, not an endorsement of the evaluator's judgement. The Skill's evaluating reference is rewritten to the new standard, with no contradictory `definition.json` instructions. The Change Cases moved into the permanent requirement Case TC43 (REQ10); the gap Cases stay with the Change.

## Verified

`npm test`: 56 pass, 0 fail, 3 todo (the block Cases that read an Observer report, UNKNOWN by design). TC38 to TC41 went from RED to GREEN, TC43 is GREEN.
