# release/C232: the red path has an advisory first slice that proves five outcomes

## Reason
The Owner's rules (30 Nov): green means CI is fulfilled; PLAN is the only phase where red may grow; in normal PDCA a red may go into a collector and never into `main`, so a promotion requires zero planned red. Every accepted red goes through one generic ratchet (controls/C239). Before any of it is wired, the red path is proven once, end to end, on real material and advisory only. This PLAN is that proof. PLAN only, no WIRE, no workflow, no ruleset, no promotion. The DO waits for controls/C239 on `main`.

## The slice
A throwaway collector `kaal/release/red-path-slice` (deleted after the ACT) holds one real `.test.mjs` Case that is red on purpose and one accepted id (a plain list of ids kept as content in the instance, never a schema in a package). A command hands the parts that already exist to Engineering's composition, by injection, and prints its verdict with an exit code: 0 PASS, 1 FAIL, 2 UNKNOWN. Release orchestrates the run and records the evidence. It decides no red-path rule.

| Part | Owner | Used as |
|---|---|---|
| Observation of the Cases at the head (GREEN, RED, UNKNOWN per id, and whether the run is complete) | Testing (`kaal-testing observe`) | the report handed to the composition |
| The judge of a run of Cases against a baseline and `previous` | Controls (`judgeRedRatchet`, controls/C239) | injected into the composition |
| "A red may be added only in a PLAN" | Change (`judgeRedAdded`, change/C274) | injected into the composition |
| The composition: `compose`, `observe`, the phase, `previous`, the added ids, and the promotion rule (`guardPromotion`: a planned red blocks a promotion into `main`) | Engineering (engineering/C64, C65) | called; its answer is the answer of the slice |
| The run, the verdict-to-exit mapping and the evidence | Release (this Change) | `05-src/red-path/run-slice.mjs`, `evidence.md` |

Release's part is a thin command and one pure function, `exitOf(answer)`, that maps Engineering's answer to the exit code (PASS 0, FAIL 1, anything else 2). The command reads Testing's observation, passes the two judges into Engineering's `compose`, and prints the answer. It computes no phase, no `previous`, no added ids and no promotion rule: every one of them is Engineering's answer. A missing composition or judge, a composition that throws, an incomplete run and an UNKNOWN answer are exit 2 and never pass. Nothing in it names a kind, reads a file other than what it is handed, or imports another capability.

## The five outcomes (each run by hand on a pull request into the throwaway collector, and recorded)
1. **An unlisted red blocks.** The red Case is observed RED and its id is not accepted: FAIL, exit 1.
2. **A stale entry blocks.** The accepted id is observed GREEN: FAIL (`stale-allowance`), exit 1.
3. **A grown list in a pull request that is not a PLAN blocks.** The accepted list gains an id outside a PLAN: FAIL, exit 1. The same growth in a PLAN passes: exit 0.
4. **An incomplete run gives exit 2.** Testing's observation is incomplete or one Case did not run to its assertion: UNKNOWN, exit 2, never PASS.
5. **A promotion into `main` with a planned red still listed blocks.** The slice asks Engineering's composition about a promotion into `main` with planned ids listed: its `guardPromotion` answers FAIL (`planned-red-on-promotion`), exit 1. The same list into a collector passes, and with no planned id the promotion passes. The rule is Engineering's, so Release holds no copy of it and no fallback.
And the positive control: with the one id accepted and observed RED, nothing grown, the result is PASS, exit 0.

## Dependencies, by element id
- **controls/C239** (`judgeRedRatchet`, DO in collector `kaal/controls/ratchet-red`): on `main` first.
- **change/C274** (red is added only in a PLAN; DO in review): on `main` first; Change names the exported function.
- **Engineering (engineering/C64, C65):** the composition (`compose`, `observe`), the rule for `previous` across a SYNC and a promotion, the ids a list gained and the phase source. The order is Engineering's proposal and Release's to change: C239 and C274 on `main`, then the C64 DO, then this Change's DO, then the lane advisory. This Change's DO waits for the C64 DO on `main`: there is no fallback and no second copy of a rule.
- **Testing:** the observation as it exists (`kaal-testing observe`); nothing new.

## Advisory means
No required check, no ruleset change, no flag row, no installed file. The result is printed and recorded in `evidence.md` of this Change with the four run outputs. It authorizes nothing: making the path a gate is a later PLAN, a WIRE and the Owner's go.

## Cases (executable drafts, RED today)
- T1929: `exitOf` maps PASS to 0, FAIL to 1, and UNKNOWN or anything else to 2; `runSlice` hands the report, `target` and both judges to the composition it is given and returns that answer's exit, for each of the five outcomes and the positive control. The composition in the Case is a fake that checks its arguments the way Engineering's contract does and answers per case. It is Engineering's Cases that prove the rules. Red: the module does not exist.
- T1930: a missing composition or judge, a composition that throws and an UNKNOWN answer are exit 2; `run-slice.mjs` holds no phase, `previous`, added-id or promotion rule and imports no package of another capability. Red: the module does not exist.
- T1931: the Change adds no workflow, ruleset, flag row or installed file, and `evidence.md` names the five outcomes with a run output each. Red: no evidence.

## DO
`05-src/red-path/run-slice.mjs` (the thin command and `exitOf`), which reads Testing's observation and hands Engineering's composition the two injected judges; the throwaway collector with its red Case and accepted id; the five runs; `evidence.md`. Run the Cases before and after.

## Not in this Change
No WIRE, no promotion, no workflow, no required check. No kind, no PLAN knowledge in Controls. No change to Testing's observation, Controls' ratchet or Change's control. The lane handover and the SYNC baseline rule are Engineering's.
