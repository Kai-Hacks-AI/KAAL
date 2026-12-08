---
id: CHG23
guid: 5b6f8a0e-3c1d-4a7e-9d52-7e0c41b8f3a6
---

# PLAN - KAAL guides checks GUIDES alone, and every Skill in the place where it is installed

## Why

Kai, 12-08: the guides workflow checks that a Skill is valid in the place it is installed, never that two copies are the same; Skills are added and removed dynamically, so no list of them may be written into a workflow; and GUIDES must verify itself with nothing but GUIDES. Today `verify kaal-guides` places SHARES from the base commit and runs `kaal-tests` with Observer reports, which makes a GUIDES check depend on SHARES, PACKAGES and TESTS. CHG20 (judging a SHARES-changing PR on its head artifact) only existed because of that dependency; it is dropped by this Change and closed with a note (Kai's go, 12-08).

## From

`engineering/.kaal/wiring/workflows/kaal-guides.yml`: one job, `verify kaal-guides`, running Pick/Pack of SHARES, `kaal-tests verify` of SHARES and TC7, then `kaal-tests verify packages/kaal-guides`.

## To

Workflow `KAAL guides`, on `pull_request`, read-only, no secret:

1. `identify guides change` outputs whether the pull request touches `packages/kaal-guides`.
2. `prepare guides` (amendment 1, Kai 12-08): step 1 after the identify jobs and the fail-fast gate. It runs only when the pull request changes GUIDES or any Skill in the three places, and makes the one GUIDES tarball with PACKAGES Pick and Pack from the pull request head, with its digest in the summary. PACKAGES is used here to make GUIDES' own artifact only: no SHARES is placed, no other supplier is built and no Observer report is read. Everything after it waits for it (`needs: prepare-guides`); if it fails nothing else runs, the rows show not-run and the workflow is red at `prepare guides`, never green. A skipped job counts as passed for a required check, so `prepare guides` must itself be required whenever any row is (an Owner ruleset decision).
2a. `verify guides`, only when GUIDES changed, after `prepare guides`: `kaal-guides verify self` from the installed tarball (GUIDES CHG8, the installed self test), then `npm ci`, `npm run build` and `npm test` in `packages/kaal-guides` for what the tarball does not ship. The summary names which evidence each part is; neither substitutes for the other. SHARES is a pinned installed dependency of GUIDES, bumped in GUIDES' own pull request.
2b. **The validator is a declared, pinned tool of GUIDES, installed once in `prepare guides`** (Kai, 12-08: "makes sense"). GUIDES declares the upstream Skill validator and its exact version in its own manifest as a tool, not a runtime dependency. `prepare guides` installs exactly that version and records it, with the tarball digest, in its result (`validator: {name, version}`); the verify rows get the validator from `prepare` and every row says which version it used. If the validator cannot be installed, `prepare guides` fails with ERROR and nothing else runs (the rows show not-run, never green). Locally the same holds: `kaal-guides verify self` reports UNKNOWN with "validator not installed", never PASS.
2c. **`verify guides` judges the solution Cases strictly, and the Cases of the Changes and releases are reported in `planned` rows** (amendment 3, Kai 12-08: change tests and solution tests are distinct; replaces the `test:excluded` exclusion of amendment 2), exactly as the KAAL hosts workflow does under CHG26 item 8. GUIDES declares `test:source` (every Case outside its changes and releases folders), `test:changes` (every Case under `02-changes/`, later `03-changes/`) and `test:releases` (every Case under `02-releases/`, absent for now). `verify guides` runs `test:source` and is strict (positive evidence, no skip, TODO or cancelled test), so it is the row that may be required. `planned guides changes` and `planned guides releases` are fixed-name, non-required rows after `prepare guides`; each reports, per subfolder (a Change id, a version), the Cases that passed, failed, were skipped or are TODO, reconciles the report with the runner's totals, and fails only with ERROR (never PASS for an incomplete report or an unexplained exit). The workflow counts the Case files of each folder itself to tell a stated empty scope from missing evidence. The supplier-block Cases (GUIDES CHG7 and CHG8, today inside the Change folders) are therefore reported in `planned guides changes`, never hidden. The Skill's own installed self test (`skills/kaal-guides/scripts/skill-rules.test.mjs`, which needs `KAAL_SKILL_LOCATION`) is not part of the source run: it belongs to the installed rows. The Cases that need the validator run, with it installed by `prepare guides`; none is left TODO. The identify decision also names the Change or Changes the pull request carries, with their titles (CHG26 item 5).
2d. **Every row meets the Engineering workflow standard** (`engineering/.kaal/wiring/workflows/standard.md`, CHG26): `identify` states its decision, `prepare` and every `verify` row state their result in a job summary and a JSON job output from one value, the evidence is positive and complete. The dynamic Skill matrices keep their dynamic names and are never themselves required; a fixed-name aggregate row, `verify skills`, waits for every matrix member and reflects their real outcomes (a failed, cancelled or missing-evidence member fails it; an empty list stated by `identify` is a legitimate no-change, told apart from verification that did not happen). The DO removes `kaal-guides.yml` from the transitional list of the standard's Case.
3. `identify .kaal skill change`, `identify .claude skill change`, `identify .agents skill change`: each outputs the names of the Skills changed under `.kaal/skills`, `.claude/skills` and `.agents/skills` as a JSON list, computed from the pull request diff. No Skill name is written in the workflow.
4. `verify .kaal skill (<name>)`, `verify .claude skill (<name>)`, `verify .agents skill (<name>)`: a dynamic matrix over each list, after `prepare guides`, each entry running `kaal-guides verify skill` on that Skill in that place, with the command installed from the prepared tarball.
5. A Skill removed in the pull request is not verified: its folder no longer exists, and the identify job lists only Skills whose folder survives at the head (a partial deletion inside a surviving Skill still lists that Skill, which is verified as it now stands). A pull request that only removes Skills therefore has an empty list and the matrix is skipped.
5a. Nothing changed in a place means that matrix is skipped, never a passing check that verified nothing. A failed install or build fails the job; the evidence stays UNKNOWN.
6. The command `kaal-guides verify skill` and GUIDES' `build`/`test` scripts are GUIDES' work (#4381). The DO waits until both are on main.

Installing this file is a WIRE and needs the Owner's go. Installing the built GUIDES Skill into `.agents/skills/` only (not `.kaal`, not `.claude`) is a later hand WIRE, also his go.

## Because

A check of a package should need that package only, and a Skill is judged where it lives, however many there are.

## Cases

[TC42](gaps/GAP1-guides-workflow-is-guides-alone-and-per-place.case.test.ts) verifies [GAP1](gaps/GAP1-guides-workflow-is-guides-alone-and-per-place.md). RED today.

## Out of scope

CHG20 is closed as superseded, not delivered: its PLAN stays on its collector, which is not promoted. The new workflow reconstructs no SHARES and depends on no PACKAGES, TESTS or Observer report. The WIREs, the `verify skill` command, any ruleset or required-check change, CHG20 (superseded).
