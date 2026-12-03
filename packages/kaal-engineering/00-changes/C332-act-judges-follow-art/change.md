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
6. **Registration format.** `planned-red.json` is `kaal-change/planned-red@1`; `readRedList` reads `kaal-controls/red-list@1`. Change's C318 (the schema transition) reconciles the format; this Change reads whatever the Controls reader accepts and treats anything else as UNKNOWN.

## Evidence sources (USE KAAL, verified 3 Dec)

hold Act and the Case lister judge from two checked-out trees: the default branch and the collector's merge result. `list-carried-cases.mjs --main <tree> --pr <tree>` reads files only; `carriedFolders` compares the two trees, not Git history, commits or PR titles. Testing's observation of the carried Cases is the second source. The only GitHub-provided inputs are the merge-result tree and the event that starts the job; neither is read as a fact about approval or authorship. This Change adds no GitHub fact: in particular no PLAN-approval fact.

Where the content cannot say enough, the answer is UNKNOWN and the gap is named by layer (Owner's 0.1):
- **Missing semantics:** KAAL does not yet define, in content, what "this Change's PLAN passed" is for Planned RED authorization (Change's C325 is defining it). Until then hold Act does not authorize a registration; it only reads it.
- **Missing evidence:** a registered Case without an observation, an unreadable list, an incomplete catalog (UNKNOWN as above).
- **Missing understanding:** not an input of the judge; it is a Skill and guidance matter.

## GREEN at ACT and the stale registration

A Case that is GREEN at ACT is normally successful delivery: it passes. If a registration for it remains, that is a **stale registration**, a concern of its own (Reduce says the entry leaves as the Case turns GREEN) and distinct from an unexpected GREEN during PLAN. hold Act reports it as `staleRegistrations` naming the Case and leaves the verdict PASS; removing the entry is the DO's, and the refinement signals of the unexpected-GREEN principle belong to PLAN refinement, not to this judge.

## Termination needs execution and integrity evidence

Termination is judged from evidence that the observed Cases actually ran completely, not from the catalog alone. `complete` is true only when Testing's run report says its execution was complete with no problems (`evidence.execution.complete` true, `problems` empty), the report matches the files that were asked for (the existing `reportProblems` check) and is for this revision, and the catalog is complete. Integrity is explicit evidence of its own: `evidence.integrity` ({ valid, source, problems }) says that the observation is the one Testing produced for these files and this revision (the run report matches what was asked and was not altered). A PASS needs both complete execution and `integrity.valid` true; an absent or invalid integrity is UNKNOWN even when every Case is GREEN and revision and catalog match. Any of them missing or false makes hold Act UNKNOWN, whatever the Cases observed. The DO makes the observation job write `evidence.execution` ({ complete, problems }) and `evidence.integrity` ({ valid, source, problems }) from the run report it already checks. The positive fixtures of every Case carry both.

## Cases (permanent `.test.mjs` in this folder, planned RED until the DO)

- T2289: a carried Change whose registered list is unreadable makes hold Act UNKNOWN; an empty readable list with every Case GREEN passes.
- T2290: a registered id not observed is UNKNOWN; a registered id observed RED at ACT is a FAIL naming it as a registered planned RED left at ACT; every Case observed GREEN but an execution that was not complete is UNKNOWN, never PASS.
- T2352: every Case GREEN with revision, catalog and execution all matching and complete, but integrity evidence absent, invalid or not saying valid, is UNKNOWN; only explicit valid integrity passes.
- T2292: a registered Case observed GREEN at ACT leaves the verdict PASS and is reported as a stale registration naming the Case.
- T2291: the four CTL records are not `designed`, and CTL24 records the forged-verdict residual risk with its owner.

They are not executed by the required checks today (packages/kaal-engineering is not a workspace, see C329), so the PR is green without them having run; they are RED when run. It is not to merge before the C323 DO (#3753) is on the collector.

## Not in this Change

Wiring, a required check, observation@2 adaptation of `controls-act.yml` (Testing's C85 consumers), the planned-red format, any change to Testing or Controls, and the conversion of parked Cases.
