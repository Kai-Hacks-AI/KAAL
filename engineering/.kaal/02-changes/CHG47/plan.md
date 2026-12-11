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

1. **Lane meaning (sourcing).** `proto` is the current unpublished development state of the package (for Engineering, its prototype before capability adoption); it exists as soon as development diverges from the published artifact, with no release step. `next` and `latest` are sourced from the npmjs `next` and `latest` dist-tag pointers (KAAL convention: release candidate and stable release; not an npm-enforced rule). The three run side by side against equivalent verification, each in its own deployment, never overwriting or conflating each other or the operational `.kaal`. Deployment mechanics belong to the adoption Changes.
2. **Permanent and visible.** All three lanes are permanent and always shown in the audit. A lane whose artifact is unavailable (no dist-tag, nothing published) or that is off by flag reports that fact as its outcome (UNKNOWN or skipped with the reason); it is never omitted and never PASS.
3. **Binding is a separate policy.** A repository variable `KAAL_<CAP>_BINDING` names the binding lanes (any, or all); unset or unreadable means `latest`, the current policy and not an invariant of the model. `verify <cap>` is fed only by the binding lanes; the others are advisory and reported. A binding lane that is off, absent or silent makes the summary UNKNOWN, never PASS. Flipping the variable needs no WIRE and needs the Owner's own go.
4. **Engineering.** Its rows keep their one source (the reviewed source on main wired into `.github`), which is its `proto`; it has no `next` or `latest` lane, and its hardness stays WIRE plus ruleset.
5. `KAAL_<CAP>_LANES` stays as the switch for which lane jobs run.

Remaining Owner decision, not this amendment's: the default binding set while no stable release exists (`latest` alone yields UNKNOWN until the first one). The amendment proposes `latest`.

### Test Case change

TC638 drops the assertion that `verify <cap>` is fed "only by `latest`" and the "outside the lanes" wording, and adds: the dist-tag sourcing of `next` and `latest`; `proto` as unpublished development; `KAAL_<CAP>_BINDING` with default `latest` and the summary fed by binding lanes only; an unavailable or off lane shown, never omitted; a missing binding lane UNKNOWN. RED against the merged item 11 (no `BINDING`, no dist-tags).
