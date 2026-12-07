# ACT - Engineering CHG14: the KAAL hosts workflow gives kaal-hosts what its Cases need

This retrospective covers [CHG14](../../../../../../../engineering/.kaal/02-changes/CHG14/plan.md): the PLAN [#4260](https://github.com/Kai-Hacks-AI/KAAL/pull/4260), its amendment [#4263](https://github.com/Kai-Hacks-AI/KAAL/pull/4263) and the DO [#4264](https://github.com/Kai-Hacks-AI/KAAL/pull/4264). The workflow source now installs the locked toolchain of PACKAGES, compiles SHARES from the checkout and installs the copy into kaal-hosts, compiles kaal-hosts, observes kaal-shares, hands its Observer report to the kaal-hosts run and puts the package's commands on the PATH of the run.

## Liked

The first live failure was reproduced locally before anything was planned, and the cause was the environment, not the Cases: 11 RED and 8 UNKNOWN became 19 GREEN and 1 UNKNOWN without touching a Case. Valid evidence was a matter of supplying what the Cases declare they need.

## Learned

- The bundled SHARES tarball ships no type declarations, so kaal-hosts' strict compile cannot pass against it. That showed only while building the DO and needed a narrow PLAN amendment because it changed TC31. The interim (compile SHARES with `--declaration` from the command line) is debt of the supplier, not a fix.
- A Case that calls a package command from `cwd/node_modules/.bin` passes when run from the package and fails under `kaal-tests verify` from the repository root. The run now sets the PATH; the Case was not weakened.
- A failed freshness sub-check after arming auto-merge was a cancelled superseded run, as before.

## Lacked

- No live run yet: the installing `.github` WIRE needs the Owner's separate authorization, and Windows and macOS are unverified (the `kaal-shares` command is spawned without a shell, which may differ on Windows).
- TC3 stays UNKNOWN until the Publisher App id is recorded; HOSTS owns that. No placeholder and no bypass.
- SHARES must ship its own type declarations; until then this compile step is debt.

## Longed For

Promote the collector, cut the byte-identical installing WIRE with Kai's go, open a pull request that touches `packages/kaal-hosts`, and keep the three Observer reports and the head SHA as the HOSTS promotion evidence. Remove the SHARES compile step when SHARES ships its types and HOSTS carries its own vendored tarball and lock.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset or required check was changed.
