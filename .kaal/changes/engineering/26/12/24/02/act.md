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

Linux, Node 24. A complete run of the 58 Case files that read the HOSTS workflow, the judge or the helper, each to completion, against the baseline `767f9f62` (the collector before the DO), recorded on [#5270](https://github.com/Kai-Hacks-AI/KAAL/pull/5270#issuecomment-8044679440).

- Baseline 313 tests in 57 files: 303 pass, 10 fail. Final: 310 pass, 3 fail. None skipped, cancelled or unexecuted.
- The seven CHG75 tests that were red by design are green. TC48 is green.
- The three failures remaining are the same on both sides and not ours: D1 (red on purpose), CHG46 GAP2 (`EISDIR`), and TC98 (`ERR_MODULE_NOT_FOUND`: `dist` is not built in a fresh clone, so it did not run its assertions). CHG4 GAP1, the 58th file, fails on both sides too.
- Mutations shown RED: TC790 (aggregate drops the outcome, lanes swapped, `latest` stops writing its outcome) and TC48 (M1 one row loses its npmjs choice and another gains a second; M2 one row loses GitHub, another loses npmjs, duplicates elsewhere; both totals stay four and four and the count-only check passes).

## Liked

- **The distinction lives in the common helper.** HOSTS adopted the mechanism of CHG78; it added no exception of its own.
- **The CPO's per-row review of TC48** closed a real gap: equal totals can hide one row with GitHub only and another with npmjs only.

## Learned

- **Describe a mutation exactly.** My first description of the balanced mismatch was wrong (a second GitHub line, when I had added a second npmjs line), and the PLAN repeated it. Record the exact edit and the result, not a summary of them.
- **A comparison needs a normal checkout.** A git worktree gave false reds for the CHG41 Cases; baselines run in a clone.
- **List the Cases that pin a count** before a DO adds a row to a workflow: TC48 asserted exactly three rows.

## Lacked

- **Nothing runs the lanes.** The variables are unset and `.github/workflows/kaal-hosts.yml` and `.github/scripts/derive-verdict.sh` do not carry this yet; a lane that really finished UNKNOWN has not been exercised in CI.
- **Judge findings for HOSTS remain** until a WIRE installs the source.

## Longed For

- **The promotion of CHG75,** reviewed separately, with a SYNC first if the collector is behind main.
- **A WIRE** of `kaal-hosts.yml` and the helper and judge copies, only on the Owner's own go; and the lane variables only on the Owner's activation.

## Closed

The Change step is closed on its collector `kaal/engineering/hosts-lanes`. Nothing is claimed about `main` before the promotion. It makes no WIRE, activation, variable, ruleset, authorization, tag, staging or publication. The HOSTS rc.2 publication HOLD and GUIDES CHG30 BLK1 are unchanged.
