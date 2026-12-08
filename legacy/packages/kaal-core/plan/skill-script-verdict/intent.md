# Skill script verdict: Intent

This is `core/C292`, a PLAN Change. It ships no code. A DO turns its planned test GREEN. The id is provisional until Release confirms it. It corrects `core/C276` (the Skill script contract, DO #3608), which is merged into its collector and not promoted.

The Owner's review of #3608 found that `judgeScriptReport` returns `pass` for an empty text report. The judge reads a verdict from the first word of the text, or from the `verdict` member of the JSON, and it only judges a verdict that it found. A report with no verdict at all is therefore not judged for it. The same happens for blank output, output that does not start with a word, and a `--json` object whose `verdict` is an empty string. This contradicts the contract: a command reports `PASS`, `FAIL` or `UNKNOWN`, and a report that states none of them is not a pass.

- **core/I56.** A command always states one of three verdicts. A report that states none, in text or in `--json`, is never judged `pass`.

Not in this Change: the five rules and the Definition, which stay as approved. It adds no rule name and changes no other behaviour of the judge. Enforcement of the rules a single report cannot show stays with the Engineering check (core/C276, Q1).
