---
id: CHG5
guid: c1ea22df-c90e-4241-b470-39924791934c
---

# PLAN - CI installs the dependencies of each package it verifies

## Why

The `KAAL tests` check ([CHG3](../CHG3/plan.md)) installs the repository root and then runs `kaal-tests verify` on every package a pull request touches. A package's own locked dependencies are not installed: `packages/kaal-packages` bundles the SHARES tarball (`file:vendor/…tgz`) and `packages/kaal-tests` bundles its dependency, so the Observer runs without them. PACKAGES found the effect: its TC22 is RED and TC23 UNKNOWN in CI, not because the package is wrong but because the runner never installed what the package declares. A check that reports the runner's gaps as the package's verdict is noise, and it would block a required gate for the wrong reason.

## From

`engineering/.kaal/wiring/workflows/kaal-tests.yml` runs `npm ci --ignore-scripts` at the root only, then `kaal-tests verify packages/<name>` for each affected package.

## To

Before `kaal-tests verify` runs on a package, the same step installs that package's own locked dependencies with scripts off: `npm ci --ignore-scripts --prefix packages/<name>`, only when `packages/<name>/package-lock.json` exists. A package without a lockfile is verified as before. The rule is the one `kaal-tests-hosts.yml` ([CHG4](../CHG4/plan.md)) already applies to `kaal-hosts`, now for every package. Nothing about what a package needs is decided in Engineering: the lockfile is the package's own declaration.

The workflow still travels as a source outside `.github`; a separate WIRE installs the changed file byte for byte, with the Owner's own go (CTL42). The check stays non-required.

## Because

Install is a CI concern, so Engineering owns it, and a package's verdict must come from its own declared dependencies and not from what the root happens to hold. The failure is then the package's, visible and honest.

## Amendment: a failed installation is UNKNOWN (CPO, on the DO)

A failed install must not produce misleading product evidence. When `npm ci` fails for a package, the workflow writes `<package>.install-failed` into the reports directory and does not run `kaal-tests verify` on that package. `tests-gate.mjs` treats that marker as UNKNOWN for the package: it fails the check, names the installation, and ignores any report beside it. The reports of the other packages stay and are judged as before. [TC12](gaps/GAP2-failed-install-yields-a-verdict.case.test.ts) verifies [GAP2](gaps/GAP2-failed-install-yields-a-verdict.md) and is RED today because the gate does not know the marker. No WIRE is part of this amendment.

## Case

[TC10](gaps/GAP1-ci-does-not-install-package-dependencies.case.test.ts) verifies [GAP1](gaps/GAP1-ci-does-not-install-package-dependencies.md). It reads the workflow sources and expects every one that runs `kaal-tests verify` to run `npm ci --ignore-scripts --prefix` for the package, guarded by its lockfile, before the verify command. It is RED today for `kaal-tests.yml`.

## Out of scope

Making any check required, and the decision on RED-by-design packages (Owner). Cases that stay UNKNOWN because a supplier's Observer report is not passed in (PACKAGES TC18 and TC26) are not an install problem: a consumer composition, its own Change. Ids follow Core's assignment at DO.
