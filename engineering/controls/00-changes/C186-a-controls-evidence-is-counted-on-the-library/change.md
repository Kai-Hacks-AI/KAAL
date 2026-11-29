# C186 change

## Reason

C184 moved one ratchet's lifecycle onto the library and replayed its history. A control's life is not a baseline file with steps: it is runs. A control swapped in for an old check is judged on its runs (the verdict of each, on which revision), beside the old check's result on the same revision, and Release counts them from job logs into a table (release/C153, `evidence/check-4.md`: A, P, disagreements, natural agreements, not-applicable). The library judges one run (`runControl`, `provenRuns`, `judgeRunning`, the stamp), and it judges adoption now (controls/C185). It does not judge the count. This Change learns on check 4 (release/CTL40, release/CTL41) what of that count the library holds and what it lacks, replaying the control's own judgments and evidence, as the CPO asked, and not the ratchet's history replay. No migration, flag, workflow, ruleset, record or activation; the CPO asked that C179 (cause of a failure) be incorporated before final conclusions.

## PLAN

1. Record the intent I44, the Requirement F244 and the Cases T1820 and T1821 in KAAL's controls instance (`engineering/controls`), not in the package: the package stays KAAL-free (Owner, 29 Nov). Both are parked RED as `.red.mjs`, which the Engineering lane does not run, and turn into the Cases the DO names.
   - T1820, enduring (the DO renames it `T1820.test.mjs`), over made-up runs: only runs the library proves count; A is a PASS the reference agrees with, P a refusal (REPORT or FAIL) the reference also refuses; a disagreement, an UNKNOWN run and a run without a reference count nowhere; a revision counts once; the result is ready only when both counts are met; a malformed input is UNKNOWN; the order of the runs changes nothing.
   - T1821, acceptance (the DO removes it and records its result here), over the real tables of check 4: the counts the adapter gives equal Release's (10 A and 3 P for each entry, required 5 and 3), the six disagreements are listed and count nowhere, and the natural agreements, fed as well, double the provoked count to 6, because the runs do not say whether a failure was provoked.
   - Both run GREEN against a scratch adapter of about thirty lines over the library's `provenRuns` (not committed). Without it both are RED. Six mutations of the scratch adapter are each caught by T1820: counting runs and not revisions, taking a missing reference as agreement, counting an unproven run, dropping the refusal-against-success disagreement, forgetting the preventive refusal, and ready on either count.
2. No script, workflow, record, flag or ruleset change in the PLAN.

## DO

Not authorized by this PLAN. On its merge into the collector `kaal/controls/controls-learning`:

1. `packages/kaal-engineering/13-source/controls/soak.mjs`: pure, importing only the library's `provenRuns`. Engineering owns consumer adaptation, so the file is in its folder and Engineering reviews it.
2. T1820 renamed `.test.mjs` and GREEN; T1821 run, GREEN, removed, its result recorded here. The whole lane GREEN.
3. Evidence, recorded here at the DO: what the library proved and what it could not, as written below, checked with C179 incorporated.
4. ACT, then the Promoting thread promotes the collector with the CPO's review.

## What the scratch replay already shows (to be confirmed at the DO)

- The library already says which runs are execution evidence (`provenRuns`): a run is valid and established by the adopter. An UNKNOWN run is not execution evidence in the library, since its verdicts are PASS, FAIL and REPORT; whether that is intended for a soak is a question for the DO.
- The library has no notion of agreement with a reference check, of distinct revisions, or of a required count. The adapter holds all three.
- The runs do not carry whether a refusal was provoked or found by chance. That is a fact someone asserts. Without it a count over-counts (3 provoked, 3 natural, 6 counted).
- Release's tables hold the judgments and the counts but not the records the library judges (`x: real`, `by: adapter`, the run and the sha). The replay had to build them from the table.

## Order and ownership

Controls plans it; Engineering owns the adapter's folder and its review; Release owns the evidence files and the counting rule. It queues behind the delivery promotions and touches no delivery root, no `.github` path, no ruleset, no WIRE, no flag and nothing under `packages/kaal-controls`.

## Not here

No WIRE, flag change, workflow change, retirement, activation or migration of check 4. Nothing reads the adapter in a workflow; whether Release's counting script should is a later Change.
