# Guard: legacy retirement (PLAN)

Capability: Guard. `guard/C213`, defect `guard/D20`, Case `guard/T1848` (ids from Core).
Collector: kaal/guard/legacy-retirement. Destination: main through a separate promotion, ahead of the check 4 WIRE.

## Request

Release found that engineering/guard/acceptance/kaal.test.mjs reads `.github/workflows/promotion-source.yml` in guard/T32, the `JOBS` list (guard/T34) and guard/T35, so the check 4 WIRE, which removes that file, turns the `Guard` job red on every pull request into `kaal/**`. Kai's view: Guard's Cases should not be coupled to installed workflow files.

## Change

PLAN of the boundary, travelling alone: guard/D20 and guard/T1848 in engineering/guard/testing.md, the Change row in engineering/guard/change.md and the RED file engineering/guard/acceptance/legacy-retirement.red.mjs. No change to kaal.test.mjs or the fixture yet.

## Verification

guard/T1848 runs the three Cases on a copy of the tree with each legacy workflow removed, once per swap (change-isolation, promotion-source, lineage-synchronization). All three fail now (`ENOENT`).

## Scope

Narrow. The DO reads a retired workflow through its `successors` entry in one resolver and names the retired job. Moving the identity pin itself to the controls (retiring guard/T32) is a follow-up after 2 December.

## Boundary

No WIRE, no ruleset edit, no retirement.

## Amendment

The CPO held the DO (#3225): its Case manufactured the identity in the successor. The Case now uses the files as installed on main (the check 4 WIRE has landed, so promotion-source passes for real), adds a negative Case (successor without the identity fails with `lost:`) and a Case for each swap whose WIRE has not landed. A swap WIRE adds its legacy workflow to `SWAPPED` in its own pull request.

## Derived swaps (amendment)

The list of landed swaps is derived from the installed files, not kept by hand, so a sync of main that brings a swap WIRE cannot turn the Cases red. A swap has landed on the evidence of its WIRE: its successor carries every pinned identity line, and the legacy workflow is absent, or carries none of those lines and is marked `(legacy`. Identity coverage alone is not authorization to retire a legacy workflow; that stays its own WIRE and Owner decision, and the Cases only classify. The non-vacuity Case (at least one swap has landed on the installed tree) is specified here. Seven Cases in `landed.red.mjs`, RED until the DO writes `landed.mjs`.
