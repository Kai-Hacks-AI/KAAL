# C332 change

PLAN only. No DO, no Wiring, no required check, no workflow, flag or ruleset change. It stays unmerged until Controls' C323 DO (#3753, `judgeTerminated`) is on its collector; `readRedList` (C249) is on main.

## Baseline (verified on main, 3 Dec)

- `engineering/release-management/05-src/phase/judge-act.mjs` (hold Act) answers from the tree and Testing's observation: a Case that is `parked` (a `.red.mjs` file) or observed RED fails, a Case not observed GREEN is UNKNOWN, no applicable Case is UNKNOWN, an incomplete catalog is UNKNOWN. It reads no registration of planned RED (`planned-red.json` in the Change folder).
- `controls-act.yml` runs the four judges advisory on every PR into `kaal/**`; no ruleset requires them.
- CTL24, CTL29, CTL30 and CTL31 say `status: designed`; the judges and the advisory jobs exist.
- C135 records a residual risk in the workflow header only: a forged verdict in a well-formed run report is not detected.

## The design

1. **Reuse the four judges and the observation job.** Nothing is rebuilt.
2. **hold Act reads the registrations.** `judgeHoldWithEvidence` takes the carried Changes' registered lists as read by Controls' `readRedList` (`{ change, list }`, `list` the reader's own answer). The caller reads the files; the judge stays pure.
   - A registered list that is not PASS (unreadable, wrong schema, missing reference) makes hold Act UNKNOWN, never PASS and never an empty list.
   - A registered id the observation did not list is UNKNOWN (the Case did not run).
   - A registered id observed RED at ACT is a FAIL that names it as a registered planned RED left at ACT (Terminate). With the ART judges on the consumer's collector the termination verdict is Controls' `judgeTerminated`, handed the observed Cases and the catalog's `complete` fact; this Change adds no second judgement.
3. **The parked-suffix fact stays** until the parked Cases are converted (no change to that rule here); registrations add to it and never replace it silently.
4. **Records match reality.** CTL24, CTL29, CTL30 and CTL31 are `implemented` while the judges exist and run advisory, as CTL7 to CTL10 are; `running` waits for evidence; preventive waits for the Owner.
5. **The residual risk is recorded where the judge is recorded:** a "Residual risk" paragraph in CTL24 naming the forged verdict in a well-formed run report, its owner (Testing's run report attestation, Guard's wiring of it), and that it is open, not closed by this Change. UNKNOWN stays the answer for a report that cannot be trusted.
6. **Registration format.** `planned-red.json` is `kaal-change/planned-red@1`; `readRedList` reads `kaal-controls/red-list@1`. Change's C325 reconciles the format; this Change reads whatever the Controls reader accepts and treats anything else as UNKNOWN.

## Cases (permanent `.test.mjs` in this folder, planned RED until the DO)

- T2289: a carried Change whose registered list is unreadable makes hold Act UNKNOWN; an empty readable list with every Case GREEN passes.
- T2290: a registered id not observed is UNKNOWN; a registered id observed RED at ACT is a FAIL naming it as a registered planned RED left at ACT.
- T2291: the four CTL records are not `designed`, and CTL24 records the forged-verdict residual risk with its owner.

The required Engineering check walks the package and runs them, so the PR is red by design and is not to merge before the transition of C324 (#3731) and the C323 DO.

## Not in this Change

Wiring, a required check, observation@2 adaptation of `controls-act.yml` (Testing's C85 consumers), the planned-red format, any change to Testing or Controls, and the conversion of parked Cases.
