# release/C232: the red path has an advisory first slice that proves five outcomes

## Reason
The Owner's rules (30 Nov): green means CI is fulfilled; PLAN is the only phase where red may grow; in normal PDCA a red may go into a collector and never into `main`, so a promotion requires zero planned red. Every accepted red goes through one generic ratchet (controls/C239). Before any of it is wired, the red path is proven once, end to end, on real material and advisory only. This PLAN is that proof. PLAN only, no WIRE, no workflow, no ruleset, no promotion. The DO waits for controls/C239 on `main`.

## The slice
A throwaway collector `kaal/release/red-path-slice` (deleted after the ACT) holds one real `.test.mjs` Case that is red on purpose and one accepted id (a plain list of ids kept as content in the instance, never a schema in a package). A command composes the parts that already exist, by injection, and prints a verdict with an exit code: 0 PASS, 1 FAIL, 2 UNKNOWN.

| Part | Owner | Used as |
|---|---|---|
| Observation of the Cases at the head (GREEN, RED, UNKNOWN per id, and whether the run is complete) | Testing (`kaal-testing observe`) | the `observed` and `complete` inputs |
| The judge of a run of Cases against a baseline and `previous` | Controls (`judgeRedRatchet`, controls/C239) | injected; PASS, FAIL or UNKNOWN |
| "A red may be added only in a PLAN" | Change (change/C274) | injected; asked only with the phase of the pull request |
| The composition and the exit code | Release (this Change); Engineering places the injection | `05-src/red-path/slice.mjs` |

Release's part is small and pure: `sliceExit({ complete, observed, baseline, previous, added, phase, target, planned, judgeRedRatchet, judgeAddedInPlan })` returns `{ exit, verdict, reason }`. `observed`, `complete`, `previous`, `added` (the ids the baseline gained over `previous`) and `phase` all come from Engineering's composition (engineering/C64, C65) as arguments: Change's judge names no ids, Engineering computes them and Change's judge is given the phase. A missing judge, an incomplete run or an UNKNOWN answer is exit 2 and never passes. Nothing in it names a kind, reads a file other than what it is handed, or imports another capability.

## The five outcomes (each run by hand on a pull request into the throwaway collector, and recorded)
1. **An unlisted red blocks.** The red Case is observed RED and its id is not accepted: FAIL, exit 1.
2. **A stale entry blocks.** The accepted id is observed GREEN: FAIL (`stale-allowance`), exit 1.
3. **A grown list in a pull request that is not a PLAN blocks.** The accepted list gains an id outside a PLAN: FAIL, exit 1. The same growth in a PLAN passes: exit 0.
4. **An incomplete run gives exit 2.** Testing's observation is incomplete or one Case did not run to its assertion: UNKNOWN, exit 2, never PASS.
5. **A promotion into `main` with a planned red still listed blocks.** `target` is `main` and `planned` (the plain ids Change's record lists) is not empty: FAIL, exit 1, whatever the ratchet says. This is Release's route rule, kept until Engineering's composition (`guardPromotion`, engineering/C64 DO) is on `main`; then the DO of this Change drops it so there is one place. The same list with `target` a collector passes. With `planned` empty the promotion passes.
And the positive control: with the one id accepted and observed RED, nothing grown, the result is PASS, exit 0.

## Dependencies, by element id
- **controls/C239** (`judgeRedRatchet`, DO in collector `kaal/controls/ratchet-red`): on `main` first.
- **change/C274** (red is added only in a PLAN; DO in review): on `main` first; Change names the exported function.
- **Engineering (engineering/C64, C65):** the composition (`compose`, `observe`), the rule for `previous` across a SYNC and a promotion, the ids a list gained and the phase source. The order is Engineering's proposal and Release's to change: C239 and C274 on `main`, then the C64 DO, then this Change's DO, then the lane advisory. Until the C64 DO is on `main` the slice reads `previous` from the base of the pull request, as CTL36 does.
- **Testing:** the observation as it exists (`kaal-testing observe`); nothing new.

## Advisory means
No required check, no ruleset change, no flag row, no installed file. The result is printed and recorded in `evidence.md` of this Change with the four run outputs. It authorizes nothing: making the path a gate is a later PLAN, a WIRE and the Owner's go.

## Cases (executable drafts, RED today)
- T1929: `sliceExit` answers exit 1 for an unlisted red, 1 for a stale entry (observed GREEN and listed), 1 for a grown list outside a PLAN, 0 for the same growth in a PLAN, 2 for an incomplete run, 1 for a planned red listed on a promotion into `main`, 0 for the same list into a collector, and 0 for the one accepted red. Red: the module does not exist.
- T1930: a missing `judgeRedRatchet` or `judgeAddedInPlan`, a judge that throws and an UNKNOWN answer are exit 2; `slice.mjs` imports no package of another capability. Red: the module does not exist.
- T1931: the Change adds no workflow, ruleset, flag row or installed file, and `evidence.md` names the five outcomes with a run output each. Red: no evidence.

## DO
`05-src/red-path/slice.mjs` and a thin command that reads Testing's observation and hands over the injected judges; the throwaway collector with its red Case and accepted id; the five runs; `evidence.md`. Run the Cases before and after.

## Not in this Change
No WIRE, no promotion, no workflow, no required check. No kind, no PLAN knowledge in Controls. No change to Testing's observation, Controls' ratchet or Change's control. The lane handover and the SYNC baseline rule are Engineering's.
