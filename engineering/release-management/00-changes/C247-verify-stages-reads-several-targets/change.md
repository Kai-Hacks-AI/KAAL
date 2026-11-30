# release/C247: verify Stages reads a stage declaration with several targets (prerequisite of release/C234)

## Reason
The release/C234 DO (#3491) adds `refs/heads/kaal/**/*` to the Collecting and Integrating ruleset sources and declares it in `stages.json` as `targets`. Its `verify Stages (Collecting)` failed with "the refs are [kaal/**, kaal/**/*], not [kaal/**]". The check runs the judge of the base (`trusted/.../judge.mjs`) over the candidate's sources and the candidate's `stages.json`; the base judge reads a part's single `target` only, so it cannot understand a declaration with `targets`. Owner decision of 30 Nov on #3491: "prepare the judge first through a separate Change. Preserve existing protection and teach the base judge to understand the new declaration before introducing the pattern. No admin bypass. Return S1 DO for review after prerequisite lands; live import remains separate."

## The contract
- `05-src/stages/judge.mjs` line 31 reads the patterns of a part as `p.targets ?? [p.target]` (one line). A part that declares only `target` is judged exactly as today. Nothing else in the judge changes: not Promoting, Publishing, Developing, the rules, the settings, the checks or the bypass list.
- No declaration, ruleset source, `controls.md` row or other Case changes. The pattern itself is not introduced here: `stages.json`, `integrating.json` and `collecting.json` stay as on main.

## Equivalent protection
Nothing is weakened. For every declaration on main (each part has only `target`) the judge output is identical; `verify Stages` still fails any source whose refs differ from the declaration, in both directions. When a part declares `targets`, the source must hold exactly those, in that order.

## Carried Cases
None change. The Cases of 05-src/stages, wiring/rulesets, C35, C66 and C168 run before and after; all must pass unchanged.

## Cases (executable drafts, RED today)
- T1982: a declaration whose Collecting part holds `target: kaal/**` and `targets: [kaal/**, kaal/**/*]` is passed by the judge when the ruleset source holds both patterns, and fails with the "refs are" finding when the source holds only `kaal/**`; a part with only `target` is judged as before. Red: the base judge reads `target` only.
- T1983: the Change is one line: `judge.mjs` holds `p.targets ?? [p.target]` for the parts and still holds the single `target` reads of Promoting and Publishing. Red: the line is not there.

## Order
PLAN, DO and ACT into the collector `kaal/release/judge-multi-target`, then SYNC and promotion at the CPO's timing. The release/C234 DO #3491 then takes main (the judge arrives with the promotion), and is returned for review. The live import stays a separate Owner decision.

## Not in this Change
No pattern, ruleset source, declaration, WIRE, import or admin bypass.
