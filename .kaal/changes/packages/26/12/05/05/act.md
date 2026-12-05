# ACT - PACKAGES fixture imports after the layout conform

This retrospective covers the fix [#4026](https://github.com/Kai-Hacks-AI/KAAL/pull/4026) on the collector `kaal/engineering/kaal-packages-c11`. It has no PLAN or DO of its own: it is a defect repair of five Case files, found by the BOOTS thread when its C5 block read TC20 through the Observer.

## Liked

The consumer's block Case did what it should. It read the supplier's Observer report, saw UNKNOWN (failed, not complete) instead of a silent pass, and named the exact cause. The fix changed import paths only: no Case, requirement or code, and TC20, TC11 and the C7 and C9 gap Cases all ran GREEN locally on Node 24 afterwards.

## Learned

- A layout conform that moves a shared fixture breaks every Case that imports it, and a Case that cannot load reads UNKNOWN downstream, not RED. After moving a fixture, run each Case that imports it, not only the ones the Change touched.
- main takes work only from a collector. A one-file repair still needs a collector, a PR into it and a promotion, so a first PR straight to main (#4025) was the wrong route and was closed.

## Lacked

Nothing in the PACKAGES checks loads every Case on main. A stale import stayed on main from the C9 promotion until another capability's Observer report exposed it.

## Longed For

The promotion of this collector, so that TC20 reads GREEN on main and BOOTS C5 BLK1 can be satisfied.

## Closed

The repair is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
