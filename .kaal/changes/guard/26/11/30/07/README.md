# Guard: audit run (PLAN)

Capability: Guard. `guard/C235`, Cases `guard/T1935`, `guard/T1936` and `guard/T1937` (ids from Core).
Collector: kaal/guard/audit-run, cut from main. The DO syncs it once guard/C228 (the walk and `ask`) is on main. Destination: main, queued behind the 2 Dec delivery.

## Request

Kai: audit is operations, a daily or weekly run over everything, not a per-change mode. `ask` answers one question for one change. Nothing walks every declaration in the repository and reports what holds or cannot be judged, so a declaration whose judge, record or facts went missing is found only when someone asks.

## Change

PLAN of the boundary, travelling alone: guard/T1935 and guard/T1936 in engineering/guard/testing.md, the Change row in engineering/guard/change.md and the RED file engineering/guard/acceptance/audit-run.red.mjs.

1. **A scheduled full walk.** `kaal-guard audit [--facts <file>] [--surface ci]` finds every `guard.json` below the root, and asks each declared action and target the way `ask` does, with the same judge, records and stacking. It reports one line per declaration (answer, route, reason, next) and a summary, and never stops at the first finding.
2. **Loud.** The answer carries the same carrier fields as `ask`: exit 0 when everything is allowed, 1 when anything is held, 2 when anything cannot be judged. On ci each held or unjudged declaration is an `::error` annotation naming its folder, and the summary says how many.
3. **Drift is a finding.** A judge module that does not load, a referenced record that is missing or malformed, or a `guard.json` that cannot be parsed is cannot judge naming the file. It is reported, never repaired, never removed.
4. **Assurance only.** The audit reads and reports. It writes no file, holds no allowance, acts on nothing and authorizes no promotion or merge: an audit that passes is not an approval, as the Testing daily inspection is not. Controls judges, as `ask` does.
5. **One engine, one more wiring point.** Owners subscribe to being guarded through their `guard.json`; the audit asks the same declarations as the hook, CI and the merge queue, with the same engine and the same answer. Cron is one more wiring point, not a mode. It answers from the declarations and local facts and consults GitHub only for a fact that exists nowhere else.
6. **"What do you guard?" answers locally.** `kaal-guard guards` lists every subscription (folder, action, routes, judge, referenced records) from the `guard.json` declarations alone: no GitHub call, no network, no judge run, no facts. It is the first thing an agent or a person asks, and the audit's walk is built on it.
7. **Schedule and wiring are not Guard's.** Guard supplies the walk and the report. The daily or weekly schedule and the workflow are Release's (Operations), a WIRE with its own go.

Guard needs no audit and enforce mode in a declaration: `ask` is the per-change answer, `audit` is the operational walk. The mode idea is not pursued.

## Verification

- guard/T1935: `audit` reports every declaration below the root, held and unjudged ones included, in one run; its exit is 0, 1 or 2 by the worst answer; on ci each finding is an `::error` annotation naming its folder; and it changes no file.
- guard/T1936: a judge module that does not load, a record that is missing or malformed and a `guard.json` that cannot be parsed are each reported as cannot judge naming the file, the run continues past each, and a clean repository exits 0.

- guard/T1937: `guards` answers "what do you guard" from the declarations alone: it lists every subscription below the root, with a network that refuses every call and with no GitHub token or environment, and its sources import nothing that reaches the network or runs `gh`.

## Scope

Narrow. One new script in the Skill (`scripts/audit.mjs`, with the two commands `audit` and `guards`), so guard/T45 and guard/F19 grow by one script, and a short SKILL.md section. No flag, no WIRE, no CI change, no judge.

## Boundary

No WIRE, no ruleset edit, no retirement.
