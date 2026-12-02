# C324 change

Asked by the Owner's ART decision (2 Dec) and the CTO's request for the transition plan away from parked red files and skipping.

## The design

1. **An engineering lane over the engineering Cases**, `engineering/lanes/cases-lane.mjs --root <dir>` (the same exit codes as the placement lane: 0 ok, 1 findings, 2 invalid input). It runs every `T<n>.test.mjs` Case through Testing's `runCases`, which reports the actual outcome of each, and hands the observations and the registrations to the judge of the placement lane (`judgeLane`, F231) with the ids of the Cases (`<scope>/T<n>`). The lane skips nothing and inverts nothing; a Case that did not run to its assertion is UNKNOWN.
2. **Registration.** A Change's `planned-red.json` sits in its folder (`engineering/<scope>/00-changes/<change>/`) in the format the placement lane reads today (`kaal-change/planned-red@1`: `{ id, reference }` per entry, `reference` the Change). The retirement of that schema belongs to Change's C318 migration and to Controls' ART judges (C323, #3729): this Change changes nothing in the format and follows the migration when it lands. Only a PLAN adds an entry; the DO removes it as the Case turns GREEN; ACT requires none left.
3. **No new parked files.** The 25 existing `.red.mjs` files are an accepted baseline (RIGID): a `.red.mjs` Case file in an engineering scope that the baseline does not list is a finding, and a listed file that no longer exists must leave the baseline (reduce). They are converted Change by Change by their owners: a Case becomes `T<n>.test.mjs` once, with its registration, and the baseline loses its entry. No bulk conversion, no rename during a DO.
4. **The check.** Switching the required Engineering check from `cases.test.mjs` to the lane is a workflow change and needs the Owner's go; this Change adds the script and its Cases and changes no workflow, flag or ruleset. Until the switch, a registered RED `.test.mjs` would still fail `cases.test.mjs`, so no Change places one before the switch. The lane runs advisory first.
5. **Controls' ART judges.** The lane judges with the placement lane's `judgeLane` today. When Controls' ART judges are on main (C323), the composition injects them (Accept for additions, `judgeRedRatchet` for Reduce, `judgeTerminated` at ACT) in a narrow amendment; this Change imports no Controls code.

## Design questions, with recommendations

1. **Ids of engineering Cases.** Recommend the Case's own exported id (`<scope>/T<n>`) as the registered id, since it is already unique and what the runner prints.
2. **Where the baseline of parked files lives.** Recommend next to the lane script, a list of paths, like other accepted baselines; an owner removes a path with the Case's conversion.
3. **Order against C320 and C321.** Their Cases T2232 to T2234 and T1888 were merged as `.red.mjs`; they convert first, as a narrow amendment each, once the lane is on main and the check is switched.

## What this Change pins (Cases, `.red.mjs` because the mechanism they test does not exist yet)

- T2245: the lane over a fixture root with a registered planned RED `.test.mjs` passes, names the held id and reports the Case RED, never GREEN and never skipped.
- T2246: an unregistered RED fails as a new finding; a registered Case observed GREEN fails as stale (reduce); a Case that did not run is UNKNOWN.
- T2247: a `.red.mjs` Case file outside the accepted baseline is a finding, and a baseline entry whose file is gone is a finding.

## Not in this Change

Any workflow, flag, ruleset or WIRE; the Engineering check switch; a bulk conversion of parked files; the planned-red schema; Controls' ART judges; any change to Testing.
