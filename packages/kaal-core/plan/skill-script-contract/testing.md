# Skill script contract: Testing

The planned outer tests live in `packages/kaal-core/test/plan/skill-script-contract.test.mjs`. Each title names the contracts it checks. They are immutable to DO and CHECK. The DO turns them GREEN and adds them to Core's `npm test`.

They read `payload/core/Skill-Script-Contract.md` and call `judgeScriptReport` from `kaal-core/skill-script-contract` with data only. The commands, exit codes and reports are fixtures. No command is run.

| Test | Checks | Loop |
| --- | --- | --- |
| core/T2050: the payload carries a `Skill Script Contract` Definition typed by `KAAL Definition`, that states the five rules, and adding it keeps every existing Node id and the Kernel's bytes | core/F147, core/A75 | Requirements |
| core/T2051: a conforming run passes: kebab-case name, exit 0 for a `PASS` that states what was judged, exit 1 for a `FAIL` and exit 2 for an `UNKNOWN` that each give a cause and a corrective action, in both the text and the `--json` forms | core/F148, core/A75 | Requirements |
| core/T2052: a non-conforming run is `fail` with its rule: a name that is not lowercase kebab-case is `name`, an exit that is not 0, 1 or 2 or does not match the verdict is `exit`, an unknown verdict is `verdict`, a `--json` output that is not exactly one object with `verdict`, `cause` and `recovery` is `shape`, and a failure without a cause or a corrective action, or a success that states nothing, is `verbose` | core/F148, core/A75 | Requirements |
| core/T2053: a missing report, a non-object, stdout that is not a string or `--json` output that does not parse is `unknown` with the fact named, never a pass, and the module is exported as `kaal-core/skill-script-contract` and imports nothing | core/F149, core/F150, core/N36, core/A75 | Requirements |

## RED evidence

Run with `npm run build -w kaal-core && node --test packages/kaal-core/test/plan/skill-script-contract.test.mjs`, outside Core's `npm test` until the DO. At `core/C276` all four are RED against the base, because the payload has no `Skill-Script-Contract.md` and `kaal-core` exports no `./skill-script-contract`.
