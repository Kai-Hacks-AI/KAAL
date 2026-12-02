# C324 change

Asked by the Owner's ART decision (2 Dec) and the CTO's request for the transition plan away from parked red files and skipping.

## The design

1. **An engineering lane over the engineering Cases**, `engineering/lanes/cases-lane.mjs --root <dir>` (exit 0 ok, 1 findings, 2 invalid input, like the placement lane). It runs every `T<n>.test.mjs` Case through Testing's `runCases`, which reports each Case's actual outcome, and judges the observations against the registrations. It skips nothing and inverts nothing; a Case that did not run to its assertion is UNKNOWN.
2. **Registration.** A Change's `planned-red.json` sits in its folder in the format that exists today (`kaal-change/planned-red@1`, `{ id, reference }`, `reference` the Change). Registration is not authorization: an entry holds a RED only while its Change is open and PLAN authorized it (Planned RED, the Change's own authorization context). The authorization is a fact the lane is given (`--authorization`, `kaal-engineering/plan-authorization@1`, `{ <change id>: pass | fail }`), produced from the Change's PLAN phase result and never derived by the lane; an absent fact or a failed PLAN is a finding (`unauthorized`), only `pass` holds the RED. A registration in a closed Change is a finding, a foreign reference is invalid input. The DO removes the entry as the Case turns GREEN; ACT requires none left.
3. **Judging is Controls' (ART).** The lane consumes Controls' reusable ART judges directly (`judgeAcceptStep` for additions with the `authorized` fact from the Change's PLAN phase, `judgeRedRatchet` for Reduce, `judgeTerminated` at ACT) once they are on main (C323); it introduces no temporary judge and no interim composition, so there is no second migration. The DO therefore waits for C323's DO on main. The Cases below pin the lane's observable behaviour and do not depend on which judge is used.
4. **Placement.** The Cases are permanent `T<n>.test.mjs` files in this Change's folder (the interim placement agreed in Foundation #3725, kept until ART is operational); no `.red.mjs` suffix. They hold a planned RED until the DO.
5. **No new parked files.** The 25 existing `.red.mjs` files are an accepted baseline that cannot grow: one outside the baseline is a finding, and a baseline entry whose file is gone must leave it. Owners convert them Change by Change (a Case becomes `T<n>.test.mjs` with its registration), no bulk conversion.
6. **The check (open, needs the Owner).** `packages/kaal-engineering/test/cases.test.mjs` walks the whole package and runs every `T<n>.test.mjs`, so a registered planned RED `.test.mjs` here fails the required Engineering check until that check is the lane. Switching the check is a workflow change and needs the Owner's go; this Change changes no workflow, flag or ruleset. Until the switch no other Change may place a permanent RED Case; this one is resolved by the stacking in the bootstrap sequence.

## Bootstrap sequence (for the CTO; no preventive control is bypassed)

The circle: the PLAN's Cases are planned RED and the required check (`cases.test.mjs`) runs them, while the lane that would hold them is delivered by this Change's own DO. Resolution by stacking, with no skipping, exclusion or check change:

1. **PLAN** (this PR, head with the RED Cases): reviewed and approved as a PLAN; CI on this head is the RED evidence (T2245 to T2247 fail because the lane is absent). It is not merged while red.
2. **Prerequisite on main**: Controls' ART judges (C323 DO, after C304's promotion), because the lane consumes them directly.
3. **DO** is a PR whose base is this PLAN branch (`claude/eng-c324-plan`), delivering `engineering/lanes/cases-lane.mjs` and the `--authorization` input. It turns T2245 to T2247 GREEN with nothing registered, so the branch head is green under the unchanged required check. The DO is reviewed on its own; the PLAN approval precedes it.
4. **Merge** the PLAN branch (PLAN commits plus the DO) into the collector once green. The history keeps the RED commit before the GREEN one.
5. **Check switch** to the lane is a separate Wiring and needs its own Owner go; only after it may a Change place a registered planned RED `.test.mjs` (C320's and C321's Cases follow then as narrow amendments).

Steps 1 to 4 need no workflow, flag or ruleset change. Step 5 is the only wiring and is not authorized here.

## Satisfiability

T2245 to T2247 were proven satisfiable with a scratch lane (Testing's `runCases` plus a path-level judge, not committed): all three GREEN against it (T2245 also for an absent, a failed and a passing PLAN fact) and RED without it.

## Design questions, with recommendations

1. **Ids of engineering Cases.** Recommend the Case's own exported id (`<scope>/T<n>`) as the registered id, since it is already unique and what the runner prints.
2. **Where the baseline of parked files lives.** Recommend next to the lane script, a list of paths, like other accepted baselines; an owner removes a path with the Case's conversion.
3. **Order against C320 and C321.** Their Cases T2232 to T2234 and T1888 are to become permanent `.test.mjs` with registration in the same interim placement, in separate narrow amendments, under the same check question as item 6.

## What this Change pins (permanent `.test.mjs` Cases in this folder, planned RED because the mechanism does not exist yet)

- T2245: the lane over a fixture root with a registered planned RED `.test.mjs` fails without a PLAN authorization fact and with a failed PLAN, and passes under a passing PLAN, names the held id and reports the Case RED, never GREEN and never skipped; the same registration in a closed Change is a finding, a foreign reference is invalid input.
- T2246: an unregistered RED fails as a new finding; a registered Case observed GREEN fails as stale (reduce); a Case that did not run is UNKNOWN.
- T2247: a `.red.mjs` Case file outside the accepted baseline is a finding, and a baseline entry whose file is gone is a finding.

## Not in this Change

Any workflow, flag, ruleset or WIRE; the Engineering check switch; a bulk conversion of parked files; the planned-red schema; Controls' ART judges; any change to Testing.
