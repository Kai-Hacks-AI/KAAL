# release/C223: the plain Branching workflow carries the two properties of release/D12

## Reason
Check 2 (`Branching`) was swapped by the WIRE #3231: the plain `pull_request` workflow `branching-plain.yml` carries the required name, and the old job of `lineage-synchronization.yml` carries `(legacy pull_request_target)`. The soak is met (9 distinct promotion revisions, 11 distinct synchronization revisions, four correct refusals, counted from the swap) and the Owner gave the go to retire the legacy job. Reading the sources for that retirement shows a gap in the successor: the Case release/T1320 (release/D12) guards two properties of the Branching workflow, and its only subject is the legacy source `05-src/wiring/workflows/lineage-synchronization.yml`:
- **The newest event decides.** A workflow-level `concurrency` group per pull request with `cancel-in-progress: true`, so an older event's run cannot finish after a newer one and leave its failure as the verdict.
- **The auto-merge method is read when the run judges.** The legacy job reads it from the pull request through `gh api`; the event's copy is as old as the event.

The plain source `05-src/wiring/workflows/branching-plain.yml` has neither: no `concurrency`, and its auto-merge entry takes `KAAL_AUTO_MERGE` from `github.event.pull_request.auto_merge.merge_method`. Removing the legacy source without this Change would remove the only Case guarding D12 and leave the required check without it. The plain workflow is the one that gates now, so D12 is open there today.

## The contract
- **The source of `branching-plain.yml` changes in two places and nowhere else.**
  - A top-level `concurrency:` block: `group: branching-plain-${{ github.event.pull_request.number }}`, `cancel-in-progress: true`. The group names the workflow (Amendment 2): the legacy workflow's group is `branching-<number>`, and a group is shared across workflows of the repository.
  - In the `auto-merge` job, the step that sets `KAAL_AUTO_MERGE` from the event is replaced by a step that reads the method the pull request has now, as the legacy job does (`gh api "repos/$GITHUB_REPOSITORY/pulls/$NUMBER" --jq '.auto_merge.merge_method // ""'`; a read that fails is exit 2, never a pass), placed before the judging step, which then takes the value from the environment it set.
  - Job names, the `needs` and `EXPECTED` lists of the aggregator `Branching`, the triggers, the permissions (`contents: read`), the pinned actions and every other step stay as they are.
- **The install is a WIRE.** `.github/workflows/branching-plain.yml` changes by a copy WIRE, byte-equal to the source, under its own Owner go, travelling alone. It is not part of this Change and happens after it is on main.
- **T1320 is not touched here, and its expectations stay.** It keeps reading the legacy source until the retirement of check 2, which changes only the file it reads (the plain source) and not one expectation: the three functions it exports, the auto-merge-off verdict and the method judged while auto-merge is on. The protection moves; it is not redefined. After this Change and its WIRE the plain source passes the same three functions.
- **The retirement waits for the corrected workflow's own runs.** The nine promotion runs counted before cannot show the two missing behaviours, so they do not count for them. After the copy WIRE, the retirement needs 5 successful preventive runs of the corrected `Branching` on distinct promotion revisions (CTL37 and CTL39 applied; CTL38 on synchronizations) and the complete real evidence of release/CTL45, which is two runs cancelled by a newer run of the same group (Amendment 2). One number applies: CTL45's minimum, not a separate smaller one. Only then is the retirement an Owner decision.
- **Order.** The check 4 removal WIRE first (delivery), then this Change, its copy WIRE, and then the retirement of check 2 as a separate Change.

## Which control owns which behaviour
- **Read-at-run auto-merge method:** release/CTL39 (verify Auto-merge method). It is the fact CTL39 judges, so the DO states it in the record CTL39.md in one sentence (the method is read from the pull request when the run judges, not taken from the event).
- **Auto-merge off is not judged:** release/CTL39 as well, in the checker (`autoMerge` of lineage.ts). Already guarded by T1320 through `branching.sh`; this Change does not touch it.
- **Freshness (CTL37) and synchronization (CTL38):** no D12 behaviour; unchanged and independent.
- **The newest event decides:** a new preventive control, **release/CTL45 verify Newest event**, owned by Release (Amendment 1, below).

## Amendment 1: concurrency is a control of its own
Review of this PLAN (CPO, after the Owner's alignment on small controls) supersedes the first answer, which left concurrency to Wiring alone. A control is classified by its purpose, not by the size of its implementation or by whether it produces a separate verdict on a pull request.
- **Control:** release/CTL45 `verify Newest event`, type preventive, owner release management, one Intent: release/I50 (the replacement of the `pull_request_target` Branching check, like CTL37 to CTL39). Ids from Core; the capability is part of the id (release/CTL45), since CTL numbers are claimed per capability.
- **Purpose:** a run that is superseded by a later run of the same workflow for the same pull request does not stand as its verdict: it is cancelled when the later run enters the group (release/D12). What the group guarantees is entry order, not event order (Amendment 2).
- **Implementation:** Wiring. The `concurrency` group of the workflow source `branching-plain.yml` (this Change) is how the control is realized, and the source stays Release's Wiring. The control record states the purpose, the owner, the Intent and the verification; it does not duplicate the YAML.
- **Verification:** release/T1900 on the source (the group and the cancellation setting are present, the read-at-run is present, the entries and the aggregator are unchanged) is its Test Case. The record names it.
- **Operational evidence:** two runs of the installed corrected workflow cancelled by a later run of the same pull request, read from the run list after the corrective WIRE (the real kind of CTL45, `real:2`).
- **Stations and flags:** it declares the four stations of its peers (Collecting, Hotfixing, Promoting, Wiring) as preventive. It has no judging entry of its own, so it adds no flag and no `flags.json` row in this Change; whether it ever needs one is Engineering's decision (flags are Engineering's) and is not made here.
- **Independence:** CTL37, CTL38 and CTL39 stay as they are. No new strategy, and no broad execution-integrity control: this one is only about the newest event.
- **Record evidence line:** the `evidence` line is the minimum the control asks for (controls/F30), which a preventive control declares with a fixture, a real and a real-failure kind and at least two real runs: `[fixture:1, real:2, provoked:1:fail]`. The control stays `designed` until two real cancelled runs of the installed corrected workflow exist, which needs its WIRE; the record says so.

## Amendment 2: coexistence, ordering and evidence
Review of Amendment 1 (CPO) found three gaps. They are closed here.
- **Coexistence with the legacy workflow.** Until check 2 is retired, `lineage-synchronization.yml` (`pull_request_target`) and `branching-plain.yml` (`pull_request`) both run for every event of a pull request. A concurrency group is shared by name across the workflows of the repository, so with the same name `branching-<number>` a run of one would cancel the run of the other, and the legacy run could cancel the plain run that carries the required `Branching` verdict. The plain group is therefore `branching-plain-<number>`: it supersedes only plain runs, and the legacy group is untouched. T1900 asserts the name carries `plain`, so the two cannot be made equal by a later edit. The legacy workflow is not changed.
- **Ordering.** GitHub orders a concurrency group by entry into the group, which can differ from the order in which events were dispatched (workflow syntax, `concurrency`). So the control does not claim that the newest event always wins. Its guarantee is narrower and true: a run that is superseded by a later run of the group is cancelled and does not finish as the verdict of that group. Two other properties of the plain workflow complete the protection and are not new: every entry binds its judgment to the head of its own event and refuses to judge when the pull request has moved (`the head read is not the revision of the event`, exit 2, never a pass), and the auto-merge method is read when the run judges (this Change). The record states the guarantee in these terms and names those two properties as context, not as claims of CTL45.
- **Evidence.** A cancelled run shows that the group cancels. It does not show the order of entry, and the record does not say it does. CTL45's `real:2` is two such cancelled runs of the installed corrected workflow; the retirement of check 2 requires exactly that evidence (see the contract), not a separate minimum of one.

## Case (executable draft, RED today)
`T1900.red.mjs` in this folder; the DO renames it to `T1900.test.mjs` unchanged.
- T1900: on the source `branching-plain.yml`, `newestEventDecides` and `autoMergeReadAtRun` (exported by release/T1320) are true and `autoMergeFromEvent` is false; its job names, the `needs` of the aggregator and its `EXPECTED` list are the current ones; its group is `branching-plain-<number>` (the name carries `plain`); its permissions are `contents: read`. Red today: the source has no concurrency group and reads the method from the event.
T1901 and T1902 are not used.

## DO
Edit the one source in the two places, add the one sentence to the record CTL39.md, write the record CTL45.md (purpose, owner, Intent, stations, verification T1900, operational evidence), rename T1900. Then run every Case that reads `branching-plain.yml` or the Branching workflows (T1320, T1641, T1642, T1644, the guard acceptance Cases that read the identities, release/T1859 to T1864) and the install judge Cases, and report them in `do.md`. Nothing else.

## Not in this Change
No WIRE and no installed-file change. No change to the legacy source, to T1320, to a ruleset, flag, credential or baseline, and no flags.json row for CTL45. No retirement.

## Design: split and overlap
Split from the retirement of check 2 on purpose: this adds a protection to the gating workflow, the retirement removes one. Overlaps release/C168 and release/D12 only in the properties it carries over.
