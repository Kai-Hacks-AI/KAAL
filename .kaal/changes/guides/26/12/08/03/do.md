# DO - The GUIDES eval standard

The DO is on the merged PLAN [#4465](https://github.com/Kai-Hacks-AI/KAAL/pull/4465). No eval is run and none is authorised.

## What changed

`kaal-guides verify eval <location>` judges one eval folder (rules in `scripts/eval-rules.ts`, the same SHARES result as `verify skill`, with the marker's `id` and `guid` in `detail`): two files and a marker, assertions asked for by the prompt, tasks piloted, run setup in `evals.json`, runs checked (missing or incomplete is UNKNOWN, mismatching is FAIL). PASS is structural conformity, not an endorsement of the evaluator's judgement. The Skill's evaluating reference describes the shape and the author rules. The Change Cases moved into the permanent requirement Case TC43 (REQ10); the gap Cases stay with the Change.

## Verified

`npm test`: 54 pass, 0 fail, 3 todo (the block Cases that read an Observer report, UNKNOWN by design). TC38 to TC41 went from RED to GREEN, TC43 is GREEN.
