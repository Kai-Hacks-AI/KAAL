---
id: CHG8
guid: 6fcd827e-fbbb-497e-9a30-d2862723fa05
---

# PLAN - CI installs the dependencies of the runner itself

## Why

[CHG5](../CHG5/plan.md) made `KAAL tests` install the dependencies of each package it verifies. The runner, `kaal-tests`, has dependencies of its own (its bundled SHARES), and they are installed only when `kaal-tests` itself is the package under test. On a pull request that touches another package, for example BOOTS (#4149) or #4166, the runner cannot start: "Cannot find package '@kaihacksai/kaal-shares' imported from packages/kaal-tests/.../kaal-tests.mjs". Every package then comes out UNKNOWN, which is the runner's gap and not the package's verdict. The same holds for any workflow source that runs the runner, including the hotfix check of [CHG7](../CHG7/plan.md).

## From

A workflow source that runs `kaal-tests` installs the repository root and, per package, the package's own lockfile. The runner's own locked dependencies are installed only if the runner is the package being verified.

## To

Every workflow source that runs `kaal-tests` first installs the runner's own locked dependencies with scripts off, `npm ci --ignore-scripts --prefix packages/kaal-tests`, in a step of its own that does not depend on which package a pull request touches, and before the first `kaal-tests` command. The lockfile is the runner's own declaration; Engineering adds no dependency and no peer dependency. A failed runner install fails the job: UNKNOWN is never a pass. The check stays non-required.

The workflow still travels as a source outside `.github`; a separate WIRE installs the changed file byte for byte, with the Owner's own go (CTL42).

## Because

The runner's dependencies are part of the runner, and installing them is a CI concern, so Engineering owns it. Without it no pull request that does not touch `kaal-tests` can ever be verified.

## Case

[TC17](gaps/GAP1-ci-does-not-install-the-runners-dependencies.case.test.ts) verifies [GAP1](gaps/GAP1-ci-does-not-install-the-runners-dependencies.md). It reads the workflow sources and expects every one that runs `kaal-tests` to install the runner's locked dependencies before the first `kaal-tests` command. It is RED today for `kaal-tests.yml`.

## Out of scope

Making any check required, how the runner resolves its bundled SHARES (the TESTS thread's), and the installing WIRE itself.
