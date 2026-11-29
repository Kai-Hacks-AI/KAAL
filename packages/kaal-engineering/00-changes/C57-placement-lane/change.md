# C57 change

Asked by Kai (29 Nov masterplan 11a, decisions 1 and 2), relayed by Controls for C220 (#3282). Engineering owns cross-product composition; the package keeps plain Cases.

## Design

**Machinery (the DO).** `engineering/placement/lane/` gets `lane.mjs`, `judge-lane.mjs` and `changes-of.mjs`, copied from the controls package with three changes: the lane defaults to `--root packages/kaal-controls` and `--register engineering/controls/plan-register.json`, the judge accepts a reference naming a Change of any package (`<package>/C<n>`), and the imports of its siblings are local. Behaviour is otherwise unchanged. The lane imports `kaal-testing/run` and `kaal-testing/expectations`: that is composition, which decision 1 gives to Engineering. The register of the controls package moves to `engineering/controls/plan-register.json` (empty today, as on main). `npm run test:engineering` runs the lane, so the package's Cases are still run and a PLAN's Case is still held as observed RED. No workflow, flag or ruleset changes, and the root script change is the only wiring.

**The Cases that move.** T1734 (the judge), T1735 (the lane) and T1736 (`changesOf`) with F231 to F233 re-home to `engineering/placement/02-requirements/`, rewritten for their new root and paths. Their numbers and what they hold stay; the scope changes from `controls` to `engineering`. This PLAN holds them as `.red.mjs` drafts, so the Engineering lane stays green. Controls' C220 DO removes the originals. Until then the same numbers exist under two scopes; the ids are scope-qualified, but I ask Core to confirm the numbers may be reused across scopes for a move. If not, the drafts take new numbers and nothing else changes.

**One new Case.** T1893 (F116): `test:engineering` runs the lane, the controls register is in `engineering/controls`, and the lane over the controls package passes on this tree.

**Proven satisfiable.** With a scratch implementation as described, T1734, T1735 and T1736 are GREEN as rewritten, and the lane over the real controls package reads 134 GREEN, 0 RED, held 0, findings 0. T1893 is not run in scratch (it needs the root script); it is RED until the DO. Scratch removed.

## Order

This lane lands before Controls' C220 DO removes the package's lane. Controls' PLAN is not blocked by this one: until the DO, a PLAN of the package parks its red Cases as `.red.mjs`, which Engineering already does.

## Not here

Controls' shim `skills/kaal-controls/scripts/registry.mjs`. Controls suggested moving its `filesAt` into `registry-run.mjs`; on main `registry-run.mjs` already reads files through Hosting (`entriesAt`) and imports only `registryAt` from the shim, so `filesAt` is used only by the shim's own command line. Deleting the shim means moving the pure `registryAt` and its helpers into Engineering, a small separate Change after this one. No WIRE, flag, ruleset or workflow change.

## PLAN amendment (29 Nov): the register sits in each Change, not in a central file

Kai settled the expected-RED model (29 Nov): expected REDs sit in context, in the Change's own folder, so they are organised by Change; PLAN adds entries (one Case per commit), DO removes them (one per commit), ACT changes nothing, Hotfix has no register allowance, and WIRE, Promotion and SYNC never change the register and reject stale entries. This amends the design above:

- **Where.** `<package>/00-changes/<change>/register.json` (`01-changes` after the layout migration, D4: `changesOf` reads the Changes of either folder name, F233 3a, pinned in T1736), `{ schema: 'kaal-engineering/expected-red@1', expected: [{ id, reference }] }`, where `id` is the test id the run reports (`test/cases.test.mjs > Cases > <Case path>`) and `reference` names the Change whose folder holds the file (`controls/C<n>`). The contract is frozen here and Engineering owns it: file `register.json`, schema `kaal-engineering/expected-red@1` (the controls package carries no `kaal-testing` name, decision 2 and T12; the lane turns the entries into Testing's expected-failures form internally). Controls' C220 conforms to it, so the package's plain runner and this lane read one file; a `reference` that is not the folder's Change is refused (exit 2). There is no `engineering/controls/plan-register.json`.
- **What the judge reads.** `changesOf` returns each Change as `{ id, open, cases, expected }`; `judgeLane({ report, changes })` builds the register from them. A registered Case must belong to its own open Change (`foreign`), and an entry in a Change that has its `act.md` is `closed`. That one finding is what makes ACT leave nothing behind, and what makes a WIRE, a Promotion or a SYNC fail on a stale entry: the lane runs on every pull request, so an entry nobody removed fails it. `nochange` and the thrown "no reference" error go, since neither can occur. A register that is not JSON, or not of that schema, is exit 2.
- **What the lane cannot judge, and Change plans** (Change thread, behind the delivery): commit order (PLAN adds one entry per commit, DO removes one per commit), a Hotfix gets no allowance (its RED evidence is the commit order), and the removal path of an abandoned Change.
- **Amended Cases (drafts, still RED):** T1734 and T1736 take the new shapes; T1735 builds its fixtures from a per-Change file, drops the `nochange` fixture and adds a malformed register (exit 2); T1893 asserts that no central register exists. Proven satisfiable with a scratch implementation: T1734 to T1736 GREEN, the lane over the real controls package 134 GREEN, 0 RED, held 0, findings 0; T1893 needs the root script and stays RED until the DO. Scratch removed.
- **Not changed.** The PLAN's own drafts stay `.red.mjs`: the lane that reads registers does not exist yet. From the DO on, a PLAN lists its REDs in its Change's folder, not as `.red.mjs`. Controls' C220 (#3282) takes the same step in its own amendment: its T1889 and T1890 entries and the removal of `test/plan-register.json`.
