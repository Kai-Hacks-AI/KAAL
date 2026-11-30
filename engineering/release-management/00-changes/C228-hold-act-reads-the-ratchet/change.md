# release/C228: hold Act lets an accepted red through and holds every other red

## Reason
The Owner's design of 30 Nov for reds: **Change judges the red of a PLAN** (change/CTL12 `verify Planned Red`: at ACT the Change's own `planned-red.json` must be empty, `open-entry` otherwise) and **the generic Controls ratchet judges accepted reds** (`accepted-red.json` next to the ratchet's records, `judgeRedRatchet`, controls/C239). Both are independent of `hold Act`. `hold Act` (release/CTL24; `controls-act.yml`, `05-src/phase/judge-act.mjs`, `lib/cases-green.mjs`) is the one gate that still knows no allowance: an ACT is held while any carried Case is **parked** (a `.red.mjs` file) or **observed RED**, whatever planned it or accepted it. A Change that carries an accepted red can therefore never pass it.

## Route (the smallest clean one) and why not retirement
- **Chosen: a source Change, no WIRE.** `hold Act` keeps what only it gives: every carried Case is *observed GREEN by Testing at the head* (an exit code is never a verdict), and nothing else changes. It reads the ratchet's accepted set instead of knowing none. `controls-act.yml` is not touched: the judge it runs is the default branch's source.
- **Not chosen: retirement.** It would remove the job by a WIRE and also the only gate that demands an *observation*, and about twenty carried Cases of releases C103, C112, C113, C122, C123, C125, C127 and C135 name it. Required checks (`Engineering`, `Workspaces`, `Acceptance`, `Hosting`, `Guard`) do fail any red Case on a pull request into a collector, but they do not read Testing's observation at the head of the ACT. Retirement needs its own equivalent-protection decision and soak. It stays an option for the Owner; this Change does not close it.

## The contract
- **`casesAreGreen({ applicable, observed, allowed })`** takes `allowed`, an array of Case ids the generic ratchet allows, default empty. A Case in `allowed` that is observed RED, or parked, is not a failing finding: it is counted in `progress.allowed` and listed in `findings` with `allowed: true`. A Case not in `allowed` is judged exactly as today: parked or observed RED is a FAIL, not observed GREEN is UNKNOWN. With an empty `allowed` the result is byte-for-byte today's.
- **`judgeHoldWithEvidence` and `judgeHold` pass `allowed` through.** Nothing else in them changes (retro rules, evidence rules, catalog completeness).
- **Who supplies `allowed`.** The carried Changes' accepted ids (a plain list of ids kept as content in the instance, never read by this judge for its meaning) go to Controls' `judgeRedRatchet({ complete, observed, baseline, previous })` (controls/C239) with the observed run of the applicable Cases. `hold Act` takes the allowance only from a PASS answer: the allowed ids are the baseline ids that are observed RED. A BLOCK, an UNKNOWN, an incomplete run, a missing or malformed list, or an unreadable export means **no allowance**, and the Case holds. The ratchet's own rules (a listed Case that is green is stale, the list never grows, the first adoption sets the baseline) are Controls'; this Change adds no rule of its own and never reads the allowance from the pull request's claim.
- **Confirmed with Controls.** (1) `previous` is the baseline on main, read by the caller; with none the answer is UNKNOWN (`no-reference`), so the Change that first adds the file gets no allowance. (2) A red is observed, never declared: a parked `.red.mjs` is not in `observed`, and listing its id makes the whole run UNKNOWN (`listed-case-absent`). So an accepted red is a `.test.mjs` Case observed RED, and a baseline never lists an id the run did not observe. (3) A listed id that is GREEN gives FAIL (`stale-allowance`); here that means **no allowance for the whole run and the ACT holds**, so an id leaves the file in the same Change that makes it green. The export is `skills/kaal-controls/scripts/red-ratchet.mjs`, `judgeRedRatchet`.
- **Composition.** How the import reaches `hold Act` without a KAAL-to-KAAL dev dependency is Engineering's to place; the DO asks Engineering first and waits for C239 on main.
- **What it does not do.** It does not touch planned reds (Change's CTL12 judges them: a planned entry at ACT is `open-entry` there), the placement lane's `planned-red.json` judge (Engineering), the required checks, `verify Triggers` or any variable, ruleset, flag or workflow. A red that is neither accepted nor planned is held exactly as today.

## Dependencies, by element id
- **controls/C239** (`judgeRedRatchet`, PLAN #3401 on collector `kaal/controls/ratchet-red`; C222 is on hold and is not the dependency): the DO waits for C239 on main. The function name and the input shape above are Controls' and follow C239's PLAN; this PLAN fixes nothing of them.
- **change/CTL12** (verify Planned Red, on main): untouched; named here because it is what makes `hold Act`'s *parked* finding for a planned red redundant.
- **Engineering (engineering/F231, F233):** untouched.

## Does Kai have to touch `KAAL_RELEASE_HOLD_ACT`?
No. This Change has no operational step. The repository variable keeps whatever value it has: the judge becomes more permissive only for an id Controls answers PASS for, never for any other. If the variable is `on` today, nothing changes for Changes with no accepted red. I cannot read the variable's value (the Actions variables API refuses), so that value is the one thing to confirm by hand if wanted.

## Impact on the 2 December delivery
None. No installed file changes and no WIRE. It waits on C239 and comes after the 2 Dec delivery.

## Cases (RED today)
- T1918: a carried Case that is observed RED and listed in `allowed` does not hold the ACT; it is counted as allowed. Red today: `allowed` is ignored.
- T1919: nothing else is let through: a RED or parked Case not in `allowed` still FAILs, an allowed id that is not applicable changes nothing, and the result with an empty `allowed` equals today's. Red today because `progress.allowed` does not exist.
- T1920: `run-controls-act.mjs` takes the allowed ids only from Controls' answer: a PASS answer allows the baseline ids that are observed RED; any other answer, a malformed list, or an unreadable export gives no allowance. Red today: it reads no allowance.
Each is an executable draft; the DO renames them unchanged. No carried Case is edited: T1260 to T1266, T1299, T1374 to T1379 and the others that name `hold Act` keep their expectations (an empty `allowed` is today's behaviour).

## Not in this Change
No WIRE, no retirement, no change to `controls-act.yml`, a ruleset, a flag, a variable or a credential. No change to Controls' ratchet or to Change's planned-red judge.
