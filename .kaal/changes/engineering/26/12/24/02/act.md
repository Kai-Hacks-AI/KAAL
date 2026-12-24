# ACT - Engineering CHG75: the HOSTS lanes, with a lane's UNKNOWN kept apart from FAIL

This retrospective covers [CHG75](../../../../../../../engineering/.kaal/02-changes/CHG75/plan.md), the lanes of the HOSTS workflow source (standard item 11): a `proto` and a `latest` lane behind `KAAL_HOSTS_LANES`, and the aggregate `verify hosts` that derives its verdict from them through the common helper. All of it is CPO approved and merged on the collector `kaal/engineering/hosts-lanes`:
- PLAN [#5265](https://github.com/Kai-Hacks-AI/KAAL/pull/5265), amendment 1 [#5268](https://github.com/Kai-Hacks-AI/KAAL/pull/5268), amendment 2 [#5335](https://github.com/Kai-Hacks-AI/KAAL/pull/5335) (the lanes export their outcome and the aggregate passes it, after CHG78 made the common mechanism), amendment 3 [#5340](https://github.com/Kai-Hacks-AI/KAAL/pull/5340) (TC48 names the four source-test rows and checks each);
- SYNC [#5336](https://github.com/Kai-Hacks-AI/KAAL/pull/5336), main into the collector;
- DO [#5270](https://github.com/Kai-Hacks-AI/KAAL/pull/5270) (`aba2ab20`).

Two amendment PRs were closed unmerged ([#5337](https://github.com/Kai-Hacks-AI/KAAL/pull/5337), [#5338](https://github.com/Kai-Hacks-AI/KAAL/pull/5338)): a `plan/*` branch accepts one push, so each CPO correction went to a new branch.

## What changed

Source only (`engineering/13-source/github/workflows/kaal-hosts.yml` and Cases). Nothing under `.github/` changed: nothing is wired, installed or activated, and `KAAL_HOSTS_LANES` and `KAAL_HOSTS_BINDING` stay unset.

- The `proto` and `latest` lanes export `outputs.outcome`, written after the result line. The aggregate's last step calls `derive-verdict.sh --binding "$BINDING" proto=<result>/<outcome> latest=<result>/<outcome>`, each lane with its own id, so a lane that finished UNKNOWN reaches the aggregate as UNKNOWN and not FAIL.
- TC772 maps a lane result to its outcome; TC790 is new (a lane that finished UNKNOWN reaches the aggregate as UNKNOWN).
- TC48 (CHG27 GAP1) names the four rows that run HOSTS Cases from source (`verify hosts (proto)`, `verify hosts standard`, `open hosts changes`, `open hosts releases`) and asserts that each chooses both fake targets; the overall counts stay as a guard.

## Test results

Linux, Node 24. Every Case file run to completion on its own: `node --experimental-strip-types --test --test-reporter=tap <file>` with `NODE_TEST_CONTEXT` unset, after `npm ci --ignore-scripts --prefix packages/kaal-packages`. Source-test results only; none of this is a CI workflow conclusion. Per-file baseline and final inventories for both sets are in [`reconciliation.md`](reconciliation.md) beside this ACT.

**1. The set of 58 files (the set of the DO review), baseline against final.** The set is `grep -rlE "kaal-hosts|judge-workflows|derive-verdict|hosts\.conf" --include=*.case.test.ts engineering`: 58 files, 338 tests. Run in a normal checkout of the repository at the baseline `767f9f62` (the collector one commit before the DO) and at the final DO head `aba2ab20`.

| | baseline `767f9f62` | final `aba2ab20` |
|---|---|---|
| tests | 338 | 338 |
| pass | 328 | 335 |
| fail | 10 | 3 |
| skipped, cancelled, unexecuted | 0 | 0 |

- The seven CHG75 tests that were red by design are green: GAP1 (1), GAP2 (1), GAP3 (2), GAP4 / TC790 (3).
- The three failing on both sides, not ours: D1 (red on purpose), CHG46 GAP2 (`EISDIR`), CHG4 GAP1 (1 test).
- TC48 (CHG27 GAP1) passes 7 of 7 on the final head.

**2. A correction.** My first reconciliation on #5270 (comment 8044679440) reported 313 tests in 57 files plus CHG4 GAP1. That was a different set, built from another pattern over `.ts` and `.mjs` files, and I did not say that it differed from the 58 files of the earlier report (comment 8043043025). That was a narrowing without a statement, and the CPO was right to ask. The 24-test gap is explained exactly. Against the 58 files, the 57-file set leaves out 8 files holding 56 tests (among them CHG4 GAP1) and adds 7 files holding 37 tests, so it is 19 tests smaller; TC98, one of the added files, did not run its 7 tests (one `ERR_MODULE_NOT_FOUND` instead, 6 fewer), which makes 25; and CHG4 GAP1 was counted again separately (+1). 338 - 25 + 1 = 314 = 313 + 1. In addition it was run in clones of the repository, where the CHG41 Cases (6 tests) fail for want of the repository's own Git state, an artefact: they pass at both heads in a normal checkout (9 of 9 and 5 of 5).

**3. The superset, so nothing is narrowed.** Every `*.test.ts` and `*.test.mjs` file that mentions `kaal-hosts`, `judge-workflows`, `derive-verdict`, `hosts.conf`, `.github/scripts`, `workflows/standard` or `KAAL_HOSTS`: **101 files, 536 tests**, a superset of the 58 files and the 57 files. Run in clones at both heads with the HOSTS `dist` built (`npm ci --ignore-scripts` and `npm run build` in `packages/kaal-hosts`).

| | baseline `767f9f62` | final `aba2ab20` |
|---|---|---|
| tests | 536 | 536 |
| pass | 493 | 500 |
| fail | 18 | 11 |
| skipped | 25 | 25 |
| cancelled, files without a summary | 0 | 0 |

- The seven fewer failures are the seven CHG75 tests. The 11 on the final are: CHG41 GAP1 and GAP2 (6 tests, the clone artefact above, green in the normal checkout), CHG46 GAP2 (1), CHG4 GAP1 (1), D1 (1), `kaal-guards` TC9 NFR2 (1, the stale TC9 reported earlier), `kaal-reviews` NFR1 (1). All are the same on the baseline.
- **TC98** now runs: with `dist` built it has 7 tests, 6 pass and 1 is skipped by the host (`this host lets th...`). Before the build, it did not run its assertions at all (`ERR_MODULE_NOT_FOUND`), so it is **UNKNOWN**, not a pass and not a FAIL; the first run proved nothing about this Change.
- **The 25 skipped tests are UNKNOWN, not passes:** TC80 (10), TC89 (6), TC96 (7), TC98 (1), CHG1 BLK1 (1). They skip because the host lacks what they need (registry, network or a writable-protection condition); they are skipped on both sides and the Change does not touch them.
- Mutations shown RED: TC790 (aggregate drops the outcome, lanes swapped, `latest` stops writing its outcome) and TC48 (M1 and M2: both totals stay four and four and the count-only check passes, the per-row check fails and names the row).

## Liked

- **The distinction lives in the common helper.** HOSTS adopted the mechanism of CHG78; it added no exception of its own.
- **The CPO's per-row review of TC48** closed a real gap: equal totals can hide one row with GitHub only and another with npmjs only.

## Learned

- **Describe a mutation exactly.** My first description of the balanced mismatch was wrong (a second GitHub line, when I had added a second npmjs line), and the PLAN repeated it. Record the exact edit and the result, not a summary of them.
- **A reconciliation names its set, and keeps it.** I changed the set between two reports and the totals no longer matched. State the exact command that selects the files, and run the same one on the baseline and the final head, or say why it differs.
- **A comparison needs a normal checkout.** The CHG41 Cases need the repository's own Git state and fail in a clone or a worktree; baselines for them run in a normal checkout.
- **List the Cases that pin a count** before a DO adds a row to a workflow: TC48 asserted exactly three rows.

## Lacked

- **Nothing runs the lanes.** The variables are unset and `.github/workflows/kaal-hosts.yml` and `.github/scripts/derive-verdict.sh` do not carry this yet; a lane that really finished UNKNOWN has not been exercised in CI.
- **Judge findings for HOSTS remain** until a WIRE installs the source.

## Longed For

- **The promotion of CHG75,** reviewed separately, with a SYNC first if the collector is behind main.
- **A WIRE** of `kaal-hosts.yml` and the helper and judge copies, only on the Owner's own go; and the lane variables only on the Owner's activation.

## Closed

The Change step is closed on its collector `kaal/engineering/hosts-lanes`. Nothing is claimed about `main` before the promotion. It makes no WIRE, activation, variable, ruleset, authorization, tag, staging or publication. The HOSTS rc.2 publication HOLD and GUIDES CHG30 BLK1 are unchanged.
