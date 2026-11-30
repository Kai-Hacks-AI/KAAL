# release/C223 DO

The source `05-src/wiring/workflows/branching-plain.yml` changed in the two places the PLAN names and nowhere else: a top-level `concurrency` group `branching-plain-${{ github.event.pull_request.number }}` (the name carries `plain`: a group is shared across workflows, and the legacy group `branching-<number>` must not cancel the plain run) with `cancel-in-progress: true`, and, in the `auto-merge` job, the step that took `KAAL_AUTO_MERGE` from the event is replaced by a step that reads `.auto_merge.merge_method` from the pull request with `gh api` (a failed read is exit 2) before the judging step. Job names, triggers, permissions, the `needs` and `EXPECTED` lists of `Branching` and every other step are as before (16 insertions, 1 deletion in the file).

`CTL39.md` gained one sentence: its one fact not in Git, the auto-merge method, is read from the pull request when the run judges. No other record changed. T1900 is renamed from `.red.mjs` to `.test.mjs`, unchanged; it was red before the DO and is green.

Checked, all green: T1900; T1320 (unchanged, still on the legacy source); T1641 to T1645 (C168); T1577 and T1578 (C158); T1598 (C153); T1793 and T1798 (C201); T1803 and T1805 (C203); T1860 to T1864 (C215); adoption-ready ("7 adopting entries, 4 stations each"); and the guard acceptance file `kaal.test.mjs` (6 pass, 0 fail). Those are the Cases that name `branching-plain.yml` or CTL39.

Not done here, as the PLAN says: the installed `.github/workflows/branching-plain.yml` is untouched, so the plain workflow that gates today still lacks both properties until the copy WIRE; T1320 is untouched; nothing is retired.

Realigned after Amendment 2 (merged): the group is `branching-plain-<number>`; T1900 asserts the name carries `plain`; the record `04-controls/CTL45-verify-newest-event/CTL45.md` is added (preventive, status designed, `evidence: [fixture:1, real:2, provoked:1:fail]`, Intent release/I50, four stations, no flag). Re-run green after the change: T1900, T1320, and the Cases listed above.
