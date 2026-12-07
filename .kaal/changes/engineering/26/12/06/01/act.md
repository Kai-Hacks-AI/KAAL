# ACT - Engineering CHG8: the runner's own dependencies are installed in CI

This retrospective covers [CHG8](../../../../../../../engineering/.kaal/02-changes/CHG8/plan.md): the PLAN [#4175](https://github.com/Kai-Hacks-AI/KAAL/pull/4175) and the DO [#4177](https://github.com/Kai-Hacks-AI/KAAL/pull/4177). It answers the finding on BOOTS DO #4149 and #4166: `KAAL tests` installed each package's own dependencies (CHG5) but not those of the runner, so on any pull request that did not touch `kaal-tests` the runner could not start and every package came out UNKNOWN.

## Liked

The fix is one step and no new dependency: the runner declares its dependencies in its own lockfile, and CI now installs that lockfile first. TC17 was RED on the collector and is GREEN on the DO. The demonstration in a clean worktree showed both halves with a package that is not the runner (`kaal-shares`): the runner failed with "Cannot find package" before, and emitted an observer report after.

## Learned

- CHG5 fixed the wrong half of the same gap: it installed what a package declares, and the runner is a package whose declarations nobody installs when it is not the package under test. A check that installs "what the PR touches" misses what it runs.
- The same fault sat in the new hotfix workflow of CHG7 (`kaal-tests-hotfix.yml`), which has the same root install only. A Case that reads every workflow source (TC17) catches this class for all workflows, including those not yet on main.
- The demonstration on a real pull request needs the installing WIRE, so the evidence in the DO is a clean-worktree run, not a CI run.

## Lacked

- No live CI evidence yet: the installing WIRE for the changed `kaal-tests.yml` is a separate step with the Owner's own go.
- `verify Workflow names` stays red on this collector for the stale `ci.yml` baseline entry (#4155 removes it, but it is on another collector). It is not required.

## Longed For

Promote this collector, then cut the installing WIRE byte for byte, then re-run `KAAL tests` on BOOTS #4149 as the live demonstration. How the runner resolves its bundled SHARES stays with the TESTS thread.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset or required check was changed.
