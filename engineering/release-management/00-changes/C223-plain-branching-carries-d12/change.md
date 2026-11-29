# release/C223: the plain Branching workflow carries the two properties of release/D12

## Reason
Check 2 (`Branching`) was swapped by the WIRE #3231: the plain `pull_request` workflow `branching-plain.yml` carries the required name, and the old job of `lineage-synchronization.yml` carries `(legacy pull_request_target)`. The soak is met (9 distinct promotion revisions, 11 distinct synchronization revisions, four correct refusals, counted from the swap) and the Owner gave the go to retire the legacy job. Reading the sources for that retirement shows a gap in the successor: the Case release/T1320 (release/D12) guards two properties of the Branching workflow, and its only subject is the legacy source `05-src/wiring/workflows/lineage-synchronization.yml`:
- **The newest event decides.** A workflow-level `concurrency` group per pull request with `cancel-in-progress: true`, so an older event's run cannot finish after a newer one and leave its failure as the verdict.
- **The auto-merge method is read when the run judges.** The legacy job reads it from the pull request through `gh api`; the event's copy is as old as the event.

The plain source `05-src/wiring/workflows/branching-plain.yml` has neither: no `concurrency`, and its auto-merge entry takes `KAAL_AUTO_MERGE` from `github.event.pull_request.auto_merge.merge_method`. Removing the legacy source without this Change would remove the only Case guarding D12 and leave the required check without it. The plain workflow is the one that gates now, so D12 is open there today.

## The contract
- **The source of `branching-plain.yml` changes in two places and nowhere else.**
  - A top-level `concurrency:` block: `group: branching-${{ github.event.pull_request.number }}`, `cancel-in-progress: true`.
  - In the `auto-merge` job, the step that sets `KAAL_AUTO_MERGE` from the event is replaced by a step that reads the method the pull request has now, as the legacy job does (`gh api "repos/$GITHUB_REPOSITORY/pulls/$NUMBER" --jq '.auto_merge.merge_method // ""'`; a read that fails is exit 2, never a pass), placed before the judging step, which then takes the value from the environment it set.
  - Job names, the `needs` and `EXPECTED` lists of the aggregator `Branching`, the triggers, the permissions (`contents: read`), the pinned actions and every other step stay as they are.
- **The install is a WIRE.** `.github/workflows/branching-plain.yml` changes by a copy WIRE, byte-equal to the source, under its own Owner go, travelling alone. It is not part of this Change and happens after it is on main.
- **T1320 is not touched here.** It keeps reading the legacy source until the retirement of check 2, which re-points it at the plain source. After this Change and its WIRE the plain source passes the same three functions T1320 exports.
- **Order.** The check 4 removal WIRE first (delivery), then this Change, its copy WIRE, and then the retirement of check 2 as a separate Change.

## Case (executable draft, RED today)
`T1900.red.mjs` in this folder; the DO renames it to `T1900.test.mjs` unchanged.
- T1900: on the source `branching-plain.yml`, `newestEventDecides` and `autoMergeReadAtRun` (exported by release/T1320) are true and `autoMergeFromEvent` is false; its job names, the `needs` of the aggregator and its `EXPECTED` list are the current ones; its permissions are `contents: read`. Red today: the source has no concurrency group and reads the method from the event.
T1901 and T1902 are not used.

## DO
Edit the one source in the two places, rename T1900. Then run every Case that reads `branching-plain.yml` or the Branching workflows (T1320, T1641, T1642, T1644, the guard acceptance Cases that read the identities, release/T1859 to T1864) and the install judge Cases, and report them in `do.md`. Nothing else.

## Not in this Change
No WIRE and no installed-file change. No change to the legacy source, to T1320, to a ruleset, flag, credential or baseline. No retirement.

## Design: split and overlap
Split from the retirement of check 2 on purpose: this adds a protection to the gating workflow, the retirement removes one. Overlaps release/C168 and release/D12 only in the properties it carries over.
