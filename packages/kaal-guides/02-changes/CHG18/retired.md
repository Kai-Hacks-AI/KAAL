# Retired change Case of CHG16

Retired by CHG18. CHG16 (the definition of GUIDES' own eval) is closed and on main. Its one gap Case, TC63, accepts only `RUN_MISSING` from `verify eval RH1`, which stopped being true when run 261210-01 (made before the standard) reached main; under the amended REQ10 the answer is UNKNOWN `RUN_DEFINITION_CHANGED`. Its other two checks (RH1's two files; the eval names its subject, pins the packed artifact and names no evaluator or model) are in the permanent TC64, so nothing it proved is lost. A change Case dies with its Change.

| Case | Case guid | Gap | What it checked |
|---|---|---|---|
| TC63 | `bbc9c5ac-8077-4852-855b-25c2c74ddbaf` | CHG16 GAP1 | RH1 has its two files, conforms and reads only a missing run, is bound to the product |

The DO removes `02-changes/CHG16/gaps/GAP1-no-guides-eval.case.test.ts`. The CHG16 PLAN and the gap record stay as history. Recover the Case with `git show <commit before the DO>:packages/kaal-guides/02-changes/CHG16/gaps/GAP1-no-guides-eval.case.test.ts`.
