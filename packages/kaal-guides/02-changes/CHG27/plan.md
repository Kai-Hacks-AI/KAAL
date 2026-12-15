## Intent

The Owner (2026-12-15): fix the Windows `RUN_FILE_NAME` defect on its own, and use the HOSTS dependency for file and path handling: "that's what the dependency to kaal-hosts should have secured". KHAI PLAYS #45 and #47 recorded false `RUN_FILE_NAME` diagnostics on Windows (2 in the checkpoint probe, 15 in the #47 run).

This Change is separate from the evaluation methodology work (purpose, design, sufficiency); that scope is proposed in `/mnt/project-files/guides/rc1/eval-scope-and-semantics.md` and is not decided here. Evidence preserved untouched: #45 and #47 records. They are not edited; a re-verification with the fixed instrument becomes a new record beside them.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-portable-run-paths.md) | `judgeRuns` in `eval-rules.ts` takes the file name with `lastIndexOf('/')` and tests the `work` folder with `split('/')`. With backslash separators the whole path is "the name", so allowed names are flagged `RUN_FILE_NAME` and `work/` files are not exempted. GUIDES depends only on SHARES and uses no HOSTS path function. | [REQ23](../../11-requirements/req23.md): the verdict is identical for forward-slash and backslash paths. |

## Observed (reproduced by simulation, 2026-12-15)

On Linux, the leaf rule applied to `C:\r\runs\x\agents\1\grading.json` returns the whole string, which is not in the allowed set; applied to the forward-slash form it returns `grading.json`. Not run on Windows; the recorded Windows diagnostics are consistent with this cause. No other `lastIndexOf('/')` or `split('/')` exists in `scripts/*.ts`.

## What the DO does

- GAP1: replaces the two separator expressions in `judgeRuns` with the HOSTS function named in BLK1 and adds the dependency on `@kaihacksai/kaal-hosts` as a consumer of it. No local separator handling is written in GUIDES.
- Case TC94 (verifies REQ23): the run-file-name judgement is applied to the same set of run paths written with `/` and with `\`, and the two verdicts are equal; a `work/x.json` path is exempt in both; a genuinely misnamed result file (`results.json`) fails in both. RED today because the backslash form fails.
- Block Case `blocks/BLK1-hosts-portable-paths.case.test.ts` (verifies BLK1, written in the DO, as the BLK Cases of CHG11): reads the supplied Observer report (`KAAL_OBSERVER_REPORT`, `KAAL_OBSERVED_COMMIT`) and is GREEN only when the HOSTS Cases are GREEN in a complete report bound to a commit on main; otherwise UNKNOWN.

## Needs (stated, not solved here)

[BLK1](blocks/BLK1-hosts-portable-paths.md): HOSTS supplies a portable path function. GUIDES neither writes it in HOSTS' folders nor works around it locally. The DO starts only when the supplier's Cases are GREEN on main.

## Not this Change

No purpose/design/sufficiency work, no `delivery.json` rule change, no CHG25 promotion, no re-verification of #45 or #47, no evaluation run, no WIRE, tag or publication.
