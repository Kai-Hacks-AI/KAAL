# Skill script verdict: Architecture

Each element names, in brackets, the Requirements it answers.

- **core/A76** [core/F151]: The change is one condition in `src/skill-script-contract.ts`. After the verdict is read, in the text form or the `--json` form, an empty verdict is a finding of the existing rule `verdict` with the message that the report states no verdict. The set of rules stays `name`, `exit`, `verdict`, `shape` and `verbose`. The `verdict` rule of core/A75 already says a verdict that is not `PASS`, `FAIL` or `UNKNOWN` is a finding, and this makes a missing verdict one too. A report whose JSON is not one object stays a `shape` finding and is not also reported as a missing verdict. The Definition's text and the README need no change: rule 3 and rule 4 already say what must be reported.

## Design questions

| Question | Recommendation |
| --- | --- |
| **Q1.** A new rule name for a missing verdict? | **No.** It is the existing `verdict` rule: a verdict that is not one of the three. A new name would change the judge's public set of rules for no gain. |
| **Q2.** Should #3613 (the ACT of core/C276) wait for this Change? | **No, merge it first.** It only folds documents and records the retrospective, and it states the judge's scope correctly. This Change's own ACT amends those documents where needed. The collector stays out of promotion until this Change's DO and ACT land. |
