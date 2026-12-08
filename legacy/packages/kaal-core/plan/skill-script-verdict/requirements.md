# Skill script verdict: Requirements

Each Requirement names, in brackets, the Intents it serves.

## Functional

- **core/F151** [core/I56]: `judgeScriptReport` returns `fail` with a finding of rule `verdict` for a report that states no verdict: empty or blank text, text whose first line does not start with a word, and a `--json` object whose `verdict` is an empty string. It does so whatever the exit code is 0, 1 or 2, and it never returns `pass` for such a report. Every conforming run of core/T2051 stays `pass`, and every non-conforming run of core/T2052 keeps its rule.
