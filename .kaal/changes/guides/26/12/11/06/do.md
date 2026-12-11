# DO - GUIDES CHG21, the eval standard derives tasks from intent, and the guide teaches a good eval

The DO is on the CHG21 PLAN (#4919, amendment 3 #4931). It writes no eval, runs nothing, chooses no evaluator, wires nothing and publishes nothing.

## What changed

- **`eval-rules.ts`**: every task cites `kaal.tasks.<id>.intent` (`TASK_INTENT_MISSING`, `INTENT_INVALID`); the guids are read from the nearest `10-intent/` above the eval folder (`INTENT_UNKNOWN`, UNKNOWN `INTENT_UNREADABLE`, UNKNOWN `INTENT_UNCOVERED` naming the intent); `requirements` must resolve in `11-requirements/` (`REQUIREMENT_UNKNOWN`); `architecture` or `source` fields and any guid that lives in `12-` to `19-` folders, cited in whatever field (`intent` included), are `TASK_SOURCE`. `kaal.repeats` (`REPEATS_TOO_FEW` below 3 for an authoring eval), cells `<arm>/<task>/<k>/`, `quality` criteria for `kind: authoring` (`QUALITY_UNDECLARED`), and `work/` kept per authoring cell (UNKNOWN `RUN_WORK_MISSING`). Files under `work/` are not held to the result-file names. All of it is in `--definition` where the definition alone decides.
- **REQ10** states the rules; **REQ15** gives GUIDES its own `10-intent/` and says RH1 reads FAIL `TASK_INTENT_MISSING` until RH2 replaces it.
- **`references/evaluating-skills.md`** teaches a good eval: from the intent, hard tasks, the citation as traceability only with qualitative review, quality declared before the run, repeats, the work kept, a pilot that tells a good and a poor solution apart.
- **`10-intent/intent.md`**: a DRAFT of GUIDES' three intents (INT1 to INT3) for the Owner to word. It is not in `files`, so it never ships.
- **Fixtures and TC43** (authorised by the PLAN): a definition built with a patch gives a task that names no sources the default intent, and the folder gets its `10-intent/` beside it; TC43 builds its tasks with `intent`. The gap Cases are unchanged.

## Verified

TC72 to TC79 are GREEN (TC77: 8 of 8). TC43, CHG17's Cases and the rest of `test:source` and `test:changes` are GREEN.

## Known red, accepted by the Owner

- **TC64** (REQ15's first test) reads RED: RH1's tasks cite no intent, so `verify eval RH1` is FAIL `TASK_INTENT_MISSING`, not UNKNOWN. The Owner decided that rule applies to every eval and that RH1 stays failing until RH2 (CHG19) replaces it. TC64 and RH1 are not edited here.
- **TC71** is still on this collector; CHG20 (retire TC71) removes it on its own collector.
