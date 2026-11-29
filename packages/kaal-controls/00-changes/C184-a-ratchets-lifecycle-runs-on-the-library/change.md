# C184 change

## Reason

The library already judges a ratchet's whole life: `judgeRun` (a run), `judgeAdoption`, `judgeProgress`, `judgeRetirement` and `judgeRatchetStep`, which chooses the step from the files. KAAL calls only `judgeRun`. Moving one ratchet's lifecycle onto the library shows what a consumer must still supply and what the library lacks, before the second ratchet and before the package is published. CTL36 first (workflow names): it has no part in the 2 December retirement WIREs, which carry CTL20's baseline.

## PLAN

1. Record the intent I42, the Requirement F242 and the Cases T1747 and T1748 (plain `.test.mjs`), both enduring and RED now (the adapter does not exist).
   - T1747 holds for every ratchet that adopts the adapter, over made-up files: the Changes of a step come from the changed paths only, once each, namespaced, from the control's own `00-changes` root; the adapter hands the library the base and head text; unchanged is PASS; a shrink carried by its Change is PASS progress; growth, a missing line and a line naming another Change are FAIL (demonstrably invalid); a step that carries no Change and an unreadable side are UNKNOWN (cannot be judged, never a pass); no ratchet on either side is nothing to judge.
   - T1747 also exercises the whole life through the adapter: an adoption (no base, one line and its Change) is PASS adoption, and without its line or with a line naming another Change it is FAIL; a retirement (an empty baseline whose history ends at zero and stays) is PASS retirement, and a ratchet that still has allowances, or one that drops its history, cannot retire; a history whose earlier line was changed, or that was removed, is FAIL.
   - T1748 holds over the real files of release/CTL36 while it has a baseline: every history line, in order, is judged as the step it was (the first as the adoption, each later one as progress, on the baseline and history as they stood then, rebuilt backwards from the real baseline and the names each line removed), and the baseline is exactly the size the last line ends at. It does not stop after the first line, so each future step of CTL36 is judged by the same Case. The one-time adoption is part of it, not a separate rule.
   - Both run GREEN against a scratch adapter of about seven lines over `judgeRatchetStep` (not committed), including every line of CTL36's real history. Without it the suite is the existing Cases GREEN and these two RED. That the real history is sound line by line is itself a first finding.
2. The register lists T1747 and T1748. No script, workflow, record, baseline or ruleset change in the PLAN.

## PLAN amendment (narrow)

Engineering's review of the DO found that `carriedChanges` throws a TypeError when the caller passes no `exists` function, while the adapter's rule is that anything unreadable or insufficient is never a pass. This amendment adds one assertion to T1747 (a missing `exists` means the Change does not exist, never a throw) and one sentence to F242. It changes no other Case, scope or sequencing. T1747 stays RED in the register until the DO.

## DO

Not authorized by this PLAN. On its merge into the collector `kaal/controls/ratchet-lifecycle`:

1. `packages/kaal-engineering/13-source/controls/ratchet-step.mjs`: pure, importing only the library's `judgeRatchetStep`. It exports `carriedChanges({paths, root, capability, exists})` and `ratchetStep({base, head, paths, root, capability, exists, window})`. Engineering owns consumer adaptation, so the file is in its folder and Engineering reviews it.
2. T1747 and T1748 GREEN; the whole package suite GREEN under the lane. Mutations the Cases catch: a Change taken from outside the root or twice; a Change of another capability; a step judged unchanged when only the history changed; a grown baseline passing; a rewritten history passing.
3. Evidence, recorded here at the DO (the flow of evidence the Owner asked for): what the adapter had to add around the library, what the library made easy, what it could not do, and what the real CTL36 files showed.
4. ACT, then the Promoting thread promotes the collector, with CPO review, queued behind the delivery promotions.

## Why an adapter in Engineering, and what it does not do

The library is pure and knows no repository. The only thing a consumer must still compute is the list of Changes a step carries from its changed paths, which is a ledger convention (`00-changes`, `C<n>`, the capability prefix). Whether that belongs in the library is one of the things this move is to teach, so it is kept in the adapter now and named as an open design question in the DO evidence.

## Order and ownership

- It queues behind the delivery promotions and touches no delivery root, no `.github` path, no ruleset, no WIRE and nothing on the swap path. It adds one new file and Cases.
- Release owns CTL36 and keeps it unchanged: its record, its baseline, its history and its workflow stay as they are. The adapter is not called by the workflow here. Calling it, so that a history step is judged on every pull request, is a later Change and a WIRE of `verify-workflow-names.yml`, an Owner go.
- CTL20 and any other ratchet are later Changes, each on what this one teaches.

## Not here

No WIRE, workflow change, flip, escalation, ruleset, baseline change, record change or npm publish. Nothing is switched on.
