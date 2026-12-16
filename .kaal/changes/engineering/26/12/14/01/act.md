# ACT - Engineering CHG64: the bin `tests-bin.sh` returns from a Pick can resolve its dependencies

This retrospective covers [CHG64](../../../../../../../engineering/.kaal/02-changes/CHG64/plan.md): PLAN [#5124](https://github.com/Kai-Hacks-AI/KAAL/pull/5124) and DO [#5132](https://github.com/Kai-Hacks-AI/KAAL/pull/5132), both merged on the collector `kaal/engineering/tests-bin-deps`.

## Test results

- TC694 and TC695 (5 tests): 4 RED and 1 GREEN against the script as it stood (the GREEN is the existing "no dependencies, no install"); 5/5 GREEN with the DO.
- CHG51 GAP2 and GAP3 stayed GREEN. CHG51 GAP1 "with the current TESTS prints the existing file its bin declares" needs a real Pick of the repository; it fails in the author's container before and after the change (the installed HOSTS there is stale), so it is not evidence either way.
- The real Pick and the real `npm install` were not demonstrated. The CPO's condition stands: a separate WIRE approval and a live CI witness.

## Liked

- GUIDES' report named the cause, the first affected run and why it was a regression of the wiring, not of their change; the PLAN could be written from it without a reproduction.
- A stub PACKAGES tool plus a fake `npm` made the install observable (exact specifier, production only, no scripts, under the Pick folder) while the script stayed real.

## Learned

- A WIRE of a script that returns an entry for a *Pick folder* must also say what that folder needs to run, not only where the entry is: the first wiring (#5023) proved the path and never ran the bin.
- A failed install is UNKNOWN, not a bin that later fails with exit 3; otherwise a verdict-shaped failure hides an environment failure.

## Lacked

- A real Pick in the container: the live check is CI after the WIRE. The wired copy `.github/scripts/tests-bin.sh` is the old one until that WIRE.
- Nothing in the workflows asserts that a bin returned by the entry can start (a smoke step). Not planned.

## Longed For

After promotion: one WIRE of `.github/scripts/tests-bin.sh` (a copy of main) with Kai's own go on its exact PR, then the first `verify kaal-guides` run as the live witness.

## Closed

The Change is closed on its collector `kaal/engineering/tests-bin-deps`. Nothing is claimed about `main` before the promotion.
