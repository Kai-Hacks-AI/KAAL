# Skill script verdict: Testing

The planned outer test lives in `packages/kaal-core/test/plan/skill-script-verdict.test.mjs`. Its title names the contracts it checks. It is immutable to DO and CHECK. The DO turns it GREEN and adds it to Core's `npm test`.

It calls `judgeScriptReport` from `kaal-core/skill-script-contract` with data only. No command is run.

| Test | Checks | Loop |
| --- | --- | --- |
| core/T2099: a report that states no verdict is `fail` with the rule `verdict` and never `pass`: empty text, blank text, text that does not start with a word, and a `--json` object with an empty `verdict`, each with exit 0, 1 and 2 | core/F151, core/A76 | Requirements |

## RED evidence

Run with `npm run build -w kaal-core && node --test packages/kaal-core/test/plan/skill-script-verdict.test.mjs`. At `core/C292` it is RED against the base: the judge returns `pass` for empty text with exit 0, 1 and 2.
