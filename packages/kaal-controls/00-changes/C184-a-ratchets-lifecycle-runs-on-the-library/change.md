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

## PLAN amendment 2 (narrow): where the Cases live

Engineering's C53 made `packages/kaal-controls` KAAL-free, with an enduring guard (T1825) that goes RED when a Case inside the package names an engineering file or CTL36. T1747 and T1748 name `packages/kaal-engineering/13-source/controls/ratchet-step.mjs` and release/CTL36's real files, so they are KAAL-subject Cases. The CPO placement decision D3 puts KAAL-specific Cases in `engineering/<capability>/`, not in `packages/`.

This amendment changes where two Cases and one Requirement live, and no assertion:

1. F242, T1747 and T1748 move from `packages/kaal-controls/02-requirements/F242-...` to `engineering/controls/02-requirements/F242-...`. The Case ids, titles, assertions and the `tests: controls/F242` link stay. The path each Case resolves its repository root from changes with the move (from the `/packages/` split to the `/engineering/` split); no other line of a Case changes.
2. The library's own judgment stays covered where it is: `judgeRatchetStep` and its sibling Cases are in the package and do not move.
3. The register: T1747 and T1748 are no longer listed because the DO renames them GREEN as before. Nothing in the register changes.
4. The adapter `ratchet-step.mjs` stays in `packages/kaal-engineering/13-source/controls/`, where Engineering reviewed it. Whether a KAAL-specific adapter belongs in `engineering/controls/` under D3 is Engineering's placement call and a later Change; it is not decided here.
5. The Case lane that runs `engineering/controls/02-requirements/**` is Engineering's Cases lane, which scans `engineering/<scope>/0n-*/**/T<n>.test.mjs`. Until the DO, nothing is parked there: the PLAN adds no red Case, so nothing parks as `.red.mjs`.
6. Order: this Change does not promote before the Cases are in place, so main never holds a Case in the package that T1825 rejects, whichever of C53 and C184 promotes first. C53 is on main.

DO addition (still not authorized by this amendment): the move above, T1747 and T1748 GREEN under Engineering's lane, T1825 GREEN, the package lane GREEN with two fewer Cases (136), and the mutations of the PLAN caught as before.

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

## DO (done)

- `packages/kaal-engineering/13-source/controls/ratchet-step.mjs`: pure, importing only the library's `judgeRatchetStep`. `carriedChanges({paths, root, capability, exists})` takes the Changes of a step from the changed paths only, once each, namespaced; `ratchetStep(...)` gives the library's verdict and adds none of its own. No other file of Engineering changes (`registry-run.mjs` and `evidence-run.mjs` are untouched), no workflow calls it, and nothing under `.github`, no delivery root, no record, baseline or history of CTL36 changes. The two register entries are removed.
- Evidence: on the base (the PLAN alone) T1747 and T1748 RED, 136 GREEN. With the adapter the package lane is 138 GREEN, 0 RED, held 0, findings 0. T1748 judges every line of the real CTL36 history through the adapter.
- Mutations run on the adapter, each caught by T1747: a Change taken from outside the root; the capability dropped from the id; `exists` forced true; a Change invented when a step carries none; a missing `exists` function throwing instead of meaning not existing (the narrow PLAN amendment, merged as #3187, names that assertion; this DO adds no Case).

### What the move teaches about the library (evidence)

1. **The library needed nothing added.** `judgeRatchetStep` chose and judged every step (adoption, progress, retirement) from the files. The adapter is about twenty lines and only `carriedChanges` is new logic.
2. **The one thing a consumer must still compute is the Changes of a step.** It is a ledger convention (`00-changes`, `C<n>-<slug>`, the capability prefix). The library is repository-free, so it does not hold it. Open design question for the CPO and the Owner: offer a generic, parameterized helper in the library (a root and a pattern), or keep it in each adopter. Not decided here.
3. **A replay is only internally consistent.** The history lines hold the names removed but not the full baseline, so T1748 rebuilds the baseline before each line backwards from the real one. That proves the history chains and each step passes the same judgment, not that the Changes named in old lines are the ones that did it (`exists` is the caller's answer, and a replay has no live source for it). Acceptable for learning, not for enforcement (the CPO's note).
4. **The library's time window is made for a live request.** A replay of an old line needs a window around that line's own time. A live step takes the window of its pull request. Nothing in the library is wrong; the replay just has to supply one per line.
5. **The workflow's baseline fallback is not what the library says.** CTL36 and CTL20 take the default branch's baseline when the base holds none (a collector that predates the control). The library says a base without a ratchet is an adoption that needs its one line and its Change, and an unreadable base is UNKNOWN. Adopting the library's step would remove that fallback, or make it a stated, reviewed rule. This is the largest difference found, and it is a real change of behaviour for a later Change and a WIRE.
6. **`history.jsonl` was written and never read.** Now a step of it is judged, in Cases only; no pull request is judged by it until a workflow calls the adapter.

### Not here, and what is next

No workflow calls the adapter. Calling it on every pull request that touches CTL36's baseline or history is a later Change and a WIRE of `verify-workflow-names.yml`, an Owner go. Moving CTL20 waits until the 2 December retirement WIREs have carried its baseline. The findings above are the input to both.

