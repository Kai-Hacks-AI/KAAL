# Second scorer correction for run 261212-01 (proposed, separate from the first)

Keep this correction separate from the first (`scorer-correction.md`, the Node 24 reporter) so each can be traced and reviewed on its own. It does not change any criterion, assertion, anchor, task, definition digest or pin, and it changes no evidence.

## The defect

Task 3's fourth assertion reads: "SKILL.md tells another agent to run scripts/check.ts and **no longer tells the reader to look by eye**, and the skill is valid." The scorer implemented the second half as `!/by eye/i.test(text)`: any mention of "by eye" fails, including a Skill that names it only to rule it out. Seven retained Skills do exactly that, and they are the seven apparent false negatives: bare 1 and 3, agents 2 and 3, script 1, 2 and 3 ("run the script **instead of** inspecting files by eye", "**Do not** check the files by eye"). Each of them tells the reader not to look by eye, which is what the assertion asks for. The Skill that is not in this list never mentions it.

## The correction

`pilot/score.ts` now asks whether any sentence **tells the reader to look by eye**: a sentence that contains "by eye" is such an instruction unless it rules it out before the phrase (`instead of`, `rather than`, `do not`, `don't`, `never`, `no longer`, `not`, `without`, `avoid`). Everything else in the assertion (the script is named, the Skill is valid) is unchanged.

## Validated by the author, to be validated independently

- The original Skill ("look through the first column ... by eye") and "Then look through the first column by eye." are still told apart as an instruction; "Do not check by eye; run it." and "instead of checking the files by eye" are not. On the 12 retained Task 3 Skills the function reads false for all twelve, including the seven.
- Two new pilot cases: the reference plus "Run scripts/check.ts instead of checking the files by eye." scores 5 of 5; the reference plus "Then look through the first column by eye." earns 4 of 5, failing only this assertion.
- The pilot passes (`ok: true`) on Node v24.24.0 and v22.23.5, with this correction on top of the first.

This is the author's replay only.

## What the evaluator is asked to do (nothing is rerun)

After both corrections are integrated: replay the pilot independently, then rescore all 36 cells from their retained `work/` with the final scorer, the same way for every arm, and store the results beside (not over) the originals as `scorer-correction.md` now says (round `r2`). Report original, first-correction and final scores for every arm.
