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

## DO (done)

- `packages/kaal-engineering/13-source/controls/soak.mjs`: pure, importing only the library's `provenRuns`. T1820 is renamed `.test.mjs` (its header comment is the only text that changed; no assertion) and the Engineering Cases lane is GREEN, 506 of 506. T1821 ran GREEN against the adapter and is removed; its result is below. Nothing outside the adapter, the two Case files and this note changed; nothing under `packages/kaal-controls`.
- Mutations of the adapter, each caught by T1820 (six, as planned): counting runs instead of revisions, a missing reference taken as agreement, an unproven run counted, a refusal against `success` not a disagreement, a preventive FAIL not counted as a refusal, ready on either count.

### Acceptance result of T1821 (check 4, the real tables)

- Both entries: 10 A, 3 P, required 5 and 3, ready; no disagreement, unproven or uncounted run among the counted rows. The adapter's counts equal Release's own.
- The six rows "inspected and not counted" are all `origin` PASS against an old check that failed. Read apart from the test, each of the six revisions (8e69ef50, 82bcde03, 8e6503f4, d5758a25, e15fb77c, e6975f17) carries a `head evidence` REPORT of the sibling entry on the same revision. They are explained: the old check is one check, the new one is two entries, so the old check fails whenever either entry refuses. They are not an unexplained disagreement, and the CPO's condition (a threshold never authorizes retirement with an unexplained disagreement) holds.
- Fed the three natural agreements as well, the head-evidence P count is 6, not 3: the runs do not tell a provoked refusal from one found by chance.

### What the library had, and what it lacked

Had: which run is execution evidence (`provenRuns`: valid, `real`, by the adapter, established by the adopter by run and revision); one verdict vocabulary for a run; the flag and mode beside each run.

Lacked, in the order the replay met them:
1. **A composite reference.** One old check is replaced by two entries. Agreement is of the combination (the aggregator `Promotion Source` is what the old check corresponds to), not of each entry with the old check. Compared entry by entry, six honest rows read as disagreements. A reference needs a rule for how entries combine; the library has none, and the adapter had to leave the six as listed disagreements.
2. **Distinct revisions and a required count.** `provenRuns` returns runs; "once per revision, per situation, at least N" is the adapter's.
3. **Provoked.** Whether a refusal was provoked is a fact someone asserts about a run; the records carry no field for it, and a count without it over-counts.
4. **Execution evidence for UNKNOWN.** The library takes PASS, FAIL and REPORT as execution evidence and drops UNKNOWN as unproven. For a soak that means an UNKNOWN run is invisible beside the count, not counted against it. check 4 has no UNKNOWN run, so the replay could not show the cost.
5. **The records themselves.** The real history is a table of job-log readings, not the records the library judges (`x: real`, `by: adapter`, run and sha). The replay builds them from the table, so the library's proof (established by the adopter) is only as good as that table.
6. **Census (C185).** The population of counted runs is the runs of one workflow from one WIRE until one read; nothing says the table holds every run in that window (the file says "uninspected: runs after 19:44 UTC"). `judgeCensus` can prove the declared runs against the scans supplied; that the scans cover every run is, again, the adopter's to establish. For a soak the missing run is the failure, so completeness matters most here.

### C179 (provisional until it is on main)

C179's collector (`kaal/controls/cause-in-verdict`) is not on main. Read there, it changes lack 4: a thrown check gives UNKNOWN with its cause (`rate-limited`, `forbidden`, `network`, `setting`), so an UNKNOWN run in a soak can be listed with a cause, and a soak can tell an UNKNOWN caused by the platform from one that hides a real unknown. The adapter does not do this yet and no Case demands it. These conclusions are not final until C179 is on main and the replay is repeated with it; whether the cause of an UNKNOWN belongs in the count's result is the first question of that repeat.

### What this changes for the next control

Before a control is adopted onto the library for its swap and soak: the reference is declared with a combination rule if one old check becomes several entries; each refusal a soak counts says whether it was provoked; the population of runs is enumerated and its completeness stated; and an UNKNOWN is counted as an UNKNOWN, with its cause. None of this activates or retires anything; the retirement of the old check 4 stays a separate Owner go after Release's own count.
