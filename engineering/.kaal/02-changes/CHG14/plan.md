---
id: CHG14
guid: e0ec6d24-4bac-4195-bdd9-df248ae81a2a
---

# PLAN - the `KAAL hosts` workflow gives kaal-hosts what its Cases need, so the evidence is valid

## Why

The first live run of `KAAL hosts` (run 47812990254 on `kaal/hosts/github-app`) failed on Linux, Windows and macOS at `kaal-tests verify packages/kaal-hosts`. Reproduced locally, the failure is the environment, not the Cases: kaal-hosts is not installed with its SHARES dependency (it has no vendored tarball and no lock file, so the CHG12 install step is skipped), it is not compiled (TC14 reads `dist/`), and the two block Cases read a SHARES Observer report that nobody supplies. The Cases stay as they are; a run that cannot start them says nothing about HOSTS, and it must never be read as GREEN.

## From

The workflow installs only the runner's dependencies and then verifies kaal-hosts as found. Locally: 11 RED and 8 UNKNOWN. With SHARES installed, compiled and the report supplied: 18 GREEN.

## To

In `kaal-hosts.yml`, before `kaal-tests verify`, for a pull request that touches kaal-hosts, on each operating system:

1. **Provide SHARES, with its types.** Compile SHARES from this checkout with the toolchain PACKAGES pins (declaration output switched on from the command line, no config change) and install that folder into kaal-hosts as a copy, scripts off, which also links the `kaal-shares` command the Cases call. The bundled tarball in `packages/kaal-tests/vendor` cannot serve: it ships no declarations, so kaal-hosts' strict compile reports TS7016. This is the interim form of the consumption decision "bundled dependency from verified local tarball"; it ends when SHARES ships its types and HOSTS carries its own vendored tarball and lock, and then the CHG5 step takes over.
2. **Compile kaal-hosts.** Install the locked dependencies of PACKAGES (`npm ci --prefix packages/kaal-packages`) and compile kaal-hosts with that pinned TypeScript from its own `kaalBuild` project into `dist`. No compiler version is chosen in CI and no type check is switched off. A failed install or compile fails the job and leaves the package UNKNOWN.
3. **Observe SHARES.** Run `kaal-tests verify packages/kaal-shares` and keep its Observer report; hand its path to the kaal-hosts run as `KAAL_SHARES_REPORT`. The report is the consumer's supply the block Cases ask for. Failures of kaal-shares' own planned-debt Cases are its own business and do not stop the step; only a missing or unreadable report does, and then the block stays UNKNOWN.
4. The kaal-hosts run has the package's own `node_modules/.bin` on its PATH, because TC11 calls `kaal-shares` from there and the runner starts from the repository root. Both Observer reports are uploaded. Nothing is skipped, `continue-on-error` and `|| true` are not used, no Case is edited or excluded, and the job still exits with TESTS' own SHARES result.

Wiring is one `.github` WIRE with Kai's own go, no auto-merge.

## Because

Valid evidence is the same Cases run with what they declare they need. Anything less (a skipped Case, a masked failure, an excluded block) would be weaker evidence, and anything more (judging in CI) is not this workflow's job.

## Open for the Owner (not solved by this Change)

**TC3 stays UNKNOWN** ("the Owner has not recorded the Publisher App id"). That is a correct UNKNOWN: until the Owner records the id, kaal-hosts cannot be all GREEN on any system. The workflow keeps reporting it as UNKNOWN. HOSTS needs the Owner's decision on the Publisher App id before the three-OS evidence can be GREEN.

## Cases

[TC31](gaps/GAP1-hosts-run-lacks-what-its-cases-need.case.test.ts) verifies [GAP1](gaps/GAP1-hosts-run-lacks-what-its-cases-need.md). RED today: the workflow installs no SHARES into kaal-hosts, compiles nothing and supplies no report. Amended before the DO: the install is the compiled checkout copy, not the tarball.

## Out of scope

Vendoring SHARES into kaal-hosts, the Publisher App id, the `KAAL tests` redesign (CHG11), making the check required, any ruleset change.
