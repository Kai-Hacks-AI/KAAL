# C57 change

Asked by Kai (29 Nov masterplan 11a, decisions 1 and 2), relayed by Controls for C220 (#3282). Engineering owns cross-product composition; the package keeps plain Cases.

## Design

**Machinery (the DO).** `engineering/placement/lane/` gets `lane.mjs`, `judge-lane.mjs` and `changes-of.mjs`, copied from the controls package with three changes: the lane defaults to `--root packages/kaal-controls` and the imports of its siblings are local. (Superseded in part by the amendment below: no register file; the planned REDs are read from each Change's `planned-red.json`.) Behaviour is otherwise unchanged. The lane imports `kaal-testing/run` and `kaal-testing/expectations`: that is composition, which decision 1 gives to Engineering. `npm run test:engineering` runs the lane, so the package's Cases are still run and a PLAN's Case is still held as observed RED. No workflow, flag or ruleset changes, and the root script change is the only wiring.

**The Cases that move.** T1734 (the judge), T1735 (the lane) and T1736 (`changesOf`) with F231 to F233 re-home to `engineering/placement/02-requirements/`, rewritten for their new root and paths. Their numbers and what they hold stay; the scope changes from `controls` to `engineering`. This PLAN holds them as `.red.mjs` drafts, so the Engineering lane stays green. Controls' C220 DO removes the originals. Until then the same numbers exist under two scopes; the ids are scope-qualified, but I ask Core to confirm the numbers may be reused across scopes for a move. If not, the drafts take new numbers and nothing else changes.

**One new Case.** T1893 (F116): `test:engineering` runs the lane, no central register exists, and the lane over the controls package passes on this tree.

**Proven satisfiable.** With a scratch implementation as described, T1734, T1735 and T1736 are GREEN as rewritten, and the lane over the real controls package reads 134 GREEN, 0 RED, held 0, findings 0. T1893 is not run in scratch (it needs the root script); it is RED until the DO. Scratch removed.

## Order

This lane lands before Controls' C220 DO removes the package's lane. Controls' PLAN is not blocked by this one: until the DO, a PLAN of the package parks its red Cases as `.red.mjs`, which Engineering already does.

## Not here

Controls' shim `skills/kaal-controls/scripts/registry.mjs`. Controls suggested moving its `filesAt` into `registry-run.mjs`; on main `registry-run.mjs` already reads files through Hosting (`entriesAt`) and imports only `registryAt` from the shim, so `filesAt` is used only by the shim's own command line. Deleting the shim means moving the pure `registryAt` and its helpers into Engineering, a small separate Change after this one. No WIRE, flag, ruleset or workflow change.

## PLAN amendment (29 Nov): the planned REDs sit in each Change, in Change's contract

Kai settled the model (29 Nov): the concept is Change's (red, then green, then refactor), named **planned-red**, kept in the Change's own folder and not centrally. Change owns the contract (change/C272, #3293, and its decision on `reference`); this lane is the KAAL placement that reads it, and it fixes no field of its own.

- **The file.** `<package>/00-changes/<change>/planned-red.json` (`01-changes` after the layout migration, D4; `changesOf` reads either, F233 3a, T1736): `{ "schema": "kaal-change/planned-red@1", "entries": [{ "id", "reference" }] }`. `id` is the test id of the Case where it really lives (`test/cases.test.mjs > Cases > <Case path>`); `reference` is the Change that holds the allowance (`controls/C<n>`), and `changesOf` refuses an entry whose `reference` is not the Change whose folder holds the file. No `.red.mjs` is parked: the Case stays where it is and shows RED in a plain run, which the package's plain runner skips and names as held elsewhere. There is no `engineering/controls/plan-register.json`.
- **What the lane does.** It runs the package's Cases, and `judgeLane({ report, changes })` judges each planned id: it must be observed RED by its assertion (`green`, `error`, `absent` otherwise) and must be a Case of its own open Change (`foreign`); an entry in a Change that has its `act.md` is `closed`. Any other RED or UNKNOWN is `red` or `unknown`. `closed` makes ACT leave nothing behind, and makes a WIRE, a Promotion or a SYNC fail on a stale entry: the lane runs on every pull request. A malformed file is exit 2. The controls package carries no `kaal-testing` name (decision 2, T12); the lane uses Testing's runner.
- **What Change judges** (its own PLAN, after the 2 Dec delivery): commit order (PLAN adds one entry per commit, DO removes one), a Hotfix with no allowance, an abandoned Change. The lane judges what is observed RED; Change judges how the list moves.
- **Amended Cases (drafts, still RED):** T1734 and T1736 take the new shapes; T1735 builds its fixtures from a per-Change file, drops the `nochange` fixture and adds a malformed list and a wrong `reference` (exit 2); T1893 asserts that no central register exists. Proven satisfiable with a scratch lane: T1734 to T1736 GREEN, the lane over the real controls package 134 GREEN, 0 RED, held 0, findings 0; T1893 needs the root script and stays RED until the DO. Scratch removed.
- **Not changed.** The PLAN's own drafts stay `.red.mjs` in `02-requirements`: the lane that reads `planned-red.json` does not exist yet. From the DO on a PLAN of a package lists its REDs in its Change's folder. Controls' C220 (#3282) conforms in its own amendment. If Change's PLAN changes a field, a narrow amendment here follows.

## PLAN amendment (30 Nov): the lane runs a held Case of a real package (engineering/D5)

Found by Controls' PLANs (#3496, #3497): the lane over `packages/kaal-controls` runs `test/cases.test.mjs`, which skips a Case that a Change's `planned-red.json` lists ("held elsewhere"). Testing's runner reads a skip as UNKNOWN, so the lane reports `error:<Case>` and fails. T1735 inlines its Case, so the real-package path was never exercised, and `.red.mjs` is no exit (T1890 refuses it).

- **The fix.** The lane sets `KAAL_PLACEMENT_LANE=1` in the run's environment (F232 clause 5). Controls' suite runs a held Case when the marker is set and skips it otherwise; that suite change is Controls' own small PLAN and DO (Controls agreed, 30 Nov). The lane then observes the Case RED by its assertion and judges it as before. Nothing about `judgeLane` changes.
- **One new Case, T1999 (F232), RED in this PLAN (`.red.mjs`).** It builds a fixture controls package with the package's real `test/cases.test.mjs`, registers a Case in a Change's `planned-red.json`, runs the lane over it and expects exit 0 with the held Case named; it also runs the suite alone and expects it to still skip the held Case. Proven satisfiable with a scratch tree (suite and lane patched): GREEN. RED in the repository today, for the right reason (`error:` through the real suite).
- **Order.** Controls' DO and this DO land in either order; T1999 goes GREEN when both are on main. A PLAN with a planned red Case in the controls package is blocked until then.

Not here: no WIRE, ruleset, workflow or flag; the lane's exit codes and `judgeLane` are unchanged.

## PLAN amendment (2 Dec, CPO): no lane marker; Testing observes, Engineering interprets

The CPO challenged the need for `KAAL_PLACEMENT_LANE` execution-context awareness in the Controls suite: Testing should observe actual Case results, Engineering should interpret them against planned-red evidence using the Controls contract, and a planned RED is not an instruction to skip execution.

- **Reconciled with current ownership.** The 30 Nov wording above (the lane sets `KAAL_PLACEMENT_LANE=1`) is withdrawn. Nothing on main sets or reads that marker: Testing's runner already starts each Case with `KAAL_TESTING_CASE` (C81), so the held Case runs and is observed RED with no knowledge of the lane. Clause 5 of F232 now says that the lane has no mode of its own and judges only what Testing observed (F231, `planned-red.json`).
- **The one execution mode that remains is Testing's, not the lane's.** `KAAL_TESTING_CASE` is the context Testing gives a Case file it runs. It matters only because the package's plain run (`node --test`) must not fail a PLAN's registered RED: the suite names a held Case as held elsewhere when Testing is not running it. Whether the suite keeps that skip is Controls' decision in its own Change; it makes a plain run blind to a planned RED, and this PLAN neither requires nor forbids it. T1999 no longer pins it.
- **T1999 amended** (still RED until the DO): it keeps the real-suite fixture, lane exit 0, the held Case named and observed RED by its assertion; it runs the lane with `KAAL_PLACEMENT_LANE` and `KAAL_TESTING_CASE` removed from the lane's environment and asserts that the lane sources name no marker of their own. The assertion that the suite alone still skips is removed.
