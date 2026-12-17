---
id: CHG47
guid: 9078de68-d453-4026-936b-6d476f9d3dee
---

# PLAN - every capability workflow judges in three lanes, and only the deployed one is hard

## Why

The Owner (12-11): the standard for all workflows is that a capability is judged from the places its code comes from, and those places differ in strength. `latest` (the deployed `.kaal`) is the hard one, `next` (the npm `next` build) and the prototype are advisory, and they come from different places. A package that has shipped `next` and now changes one file runs that file as `proto`. Which lanes run is a switch the Owner can flip without a WIRE. The same idea holds for githooks and other machinery where it makes sense. Today item 9 has one `verify <cap> standard` aggregate and one `proto <cap>` place, so a source a capability judges is not told apart by where it comes from, and nothing says which verdict may block.

## From

`standard.md` item 9 gives a capability the rows `identify`, `open`, `prepare`, `active/verify <cap> change`, `verify <cap> standard` and an unspecified `proto <cap>` (item 10). Nothing says what a lane is, which lane is required, or how an Owner turns one on. The installed workflows (hosts, releases, guides, publishing) have no lanes.

## To

A new item 11 of `standard.md` (the DO writes it; this PLAN states it):

1. **Lanes.** A capability row set `verify <cap>` is judged in up to three parallel jobs: `verify <cap> (proto)`, `verify <cap> (next)`, `verify <cap> (latest)`. Fixed names, never a matrix name (item 1).
   - **proto** runs the Cases against what the pull request builds from its own source: not only Engineering scripts, but the capability's package built from the PR head. A package that shipped `next` and changes one file runs that file in `proto`. Advisory.
   - **next** runs them against the npm `next` build. Advisory.
   - **latest** runs them against the deployed `.kaal` of main. It is the **hard lane**.
2. **One required summary.** The job `verify <cap>` is the single fixed row a ruleset may require. It waits for the lane jobs and its verdict is fed **only by the `latest` lane**; `proto` and `next` are reported and never decide it. Its summary names every lane, whether it ran or was skipped, the flag that decided it, and each lane's outcome (an audit). A `latest` lane that was due and did not report is UNKNOWN, never PASS (item 5). **When the Owner explicitly turns `latest` off** (the flag names no `latest`), the summary is UNKNOWN with the reason `latest disabled by flag`, never PASS and never a skipped-so-green row: a skipped hard lane cannot make a required row pass. A disabled `latest` therefore leaves the required `verify <cap>` unmet; to merge without it the Owner changes the ruleset (a separate, explicit step), not the flag. The summary names the disabled lane and the flag that disabled it.
3. **Flags.** A GitHub repository variable `KAAL_<CAP>_LANES` (for example `latest` or `next,latest`) decides which lane jobs run, by an `if:` on the job; a lane that is off shows skipped with the reason `flag`. A flag that is unset or unreadable means `latest` only. Flipping a flag needs no WIRE; it is an activation and needs the Owner's own go.
4. **Engineering's own rows are outside the lanes.** Engineering has no package or release concept: its rows (`KAAL Engineering`, `GitHub ...`) have one source, the reviewed source on main wired into `.github`. Hardness there is decided by WIRE plus ruleset, not by a lane.
5. **Machinery of the same kind** (githooks and other deployed machinery) takes the same three names where it has the same three sources; each such application is its own Change.
6. **Adoption.** Existing workflows adopt the lanes by their own Change, each ending in its own WIRE (one WIRE per Change, so its effect shows alone): hosts, releases, guides (inside the CHG23 re-plan), publishing, then the new capability workflows (tests, changes, plans, packages). This PLAN wires nothing and changes no workflow.

## Because

One standard for all capability workflows lets a reader tell, from the row name alone, where a verdict comes from and whether it may block; a lane can be tried advisory before it is made hard, without a WIRE, and an audit shows which lanes were on.

## Test Cases

[TC638](gaps/GAP1-standard-states-the-lanes.case.test.ts) verifies [GAP1](gaps/GAP1-standard-states-the-lanes.md): RED today because `standard.md` has no item 11. It reads the standard as data: the three lane names, `verify <cap>` as the one required summary fed only by `latest`, the flag variable, the Engineering exclusion, and one-WIRE-per-Change adoption. It runs no workflow.

## Order

The collector is cut from main, where the standard still sits at the old path. The DO waits until CHG46 is promoted and one SYNC has brought it in, so item 11 is written into `engineering/13-source/github/workflows/standard.md`; TC638 reads the new home when it exists and the old one before.

## Out of scope

Any change of an installed or source workflow, any WIRE, any ruleset or variable; the lane implementation per capability (adoption Changes); githooks (own Change); the wording of summaries.

## Amendment 1 - the lanes are a model; binding is a policy

Requested by the Owner/CPO on #4956 and confirmed by Kai (12-11 22:35: keep all three permanent lanes; absence must be visible, never silently omitted). Narrow: it changes TC638 and item 11's wording only; no workflow, WIRE, ruleset or variable.

### From

Item 11 hard-wires binding into the lane model: only `latest` feeds `verify <cap>`, lane meanings are mine (`latest` = deployed `.kaal` of main), and Engineering's rows are "outside the lanes".

### To

1. **Two lanes first.** The model starts by proving a two-lane deployment: `proto` (the current development in `packages/`, unpublished) and `latest` (the npmjs `latest` tag, deployed into the operational `.kaal`). The first published release candidate can be `latest` (npmjs initial publication requires `latest`). `next` (the npmjs `next` tag) is introduced once 0.0.1 establishes the stable baseline. Mature example: `latest` 0.0.1 in `.kaal`, `next` 0.0.2-rc.0 from npmjs, `proto` developing towards 0.0.2 in `packages/`: three versions of one capability side by side for comparison, not three complete KAAL environments.
2. **A lane identifies the verifier, not the scope (Owner/CPO, 12-12).** `proto`, `next` and `latest` name the capability version that performs the verification. They do not determine what is verified: that is a separate, independent dimension (Current = main, Target = the incoming branch; and the Change, its declared delta with its own Test Cases). Any lane can verify any scope, so the same scope can be compared across the three versions. Binding (item 4) is a third independent choice. How scope and expected RED are decided is left to its own proposal.
3. **Visible.** A lane that is not yet instantiated (no `next` before 0.0.1) or whose artifact is unavailable reports that fact on the audit; it is never silently omitted and never PASS.
4. **Binding is its own policy, decided so far (Kai, 12-12):** `proto` is the default binding until `latest` is operational, and `next` likewise once its deployment concept is settled; binding stays independent of deployment. Item 11 no longer says that only `latest` feeds `verify <cap>`; the summary is fed by the binding lanes, the others are reported and advisory. **Case selection is not decided here** and is left to its own proposal.
5. **Engineering.** Its rows keep their one source (the reviewed source on main wired into `.github`), which is its `proto`; it has no `next` or `latest` lane.
6. `KAAL_<CAP>_LANES` stays as the switch for which lane jobs run.

Decided (Kai, 12-11): the `next` lane is deployed in `engineering/.kaal`, not in the operational `.kaal`; that location may need cleanup first, which the adoption Change for the first `next` lane handles. The exact layout under it is that Change's design.

### Test Case change

TC638 drops the assertions that `verify <cap>` is fed "only by `latest`" and that Engineering is "outside the lanes", and asserts: `proto` as unpublished development in `packages/`; `latest` and `next` sourced from the npmjs dist-tags; the two-lane start with `next` introduced after the stable baseline; a lane identifying the verifying version and never the verification scope; an unavailable lane shown and never omitted; binding stated as independent of the lane model and of deployment, with `proto` the default until `latest` is operational; Engineering's rows are its `proto`. RED against the merged item 11 (no dist-tags, no two-lane start, binding hard-wired).
