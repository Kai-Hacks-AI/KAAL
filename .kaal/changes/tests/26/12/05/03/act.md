# ACT - kaal-tests CHG7: verify is the public command

This retrospective covers [CHG7](../../../../../../../packages/kaal-tests/02-changes/CHG7/plan.md).

## Liked

The supplier block resolved cleanly: SHARES' three Cases read GREEN once its package is built, and the frozen `observer@1` reports made equality with `observe` checkable.

## Learned

- A supplier's Cases can read RED on a fresh checkout only because its `dist` is not built; the observation needs the build first.
- The alias keeps consumers GREEN without any edit to them.
- A bundled dependency must load lazily: an eager import broke `run` in the installed copy and the eval caught it (5/8).

## Lacked

The tarball in `vendor/` was built from main's SHARES source with `tsc` and `npm pack` here, not with Pick and Pack, so it is not the PACKAGES-verified artifact yet; replace it with the verified tarball (then with the npmjs dependency). A copy of the script installed by `init` has no SHARES, so `help` and `verify` need the package install, while `run` works anywhere. `test/consumer.test.mjs` already failed on the collector base and still does. The actual consumer Cases (CHANGES, PACKAGES) were not found in this checkout to run; the `observe` alias is the guarantee.

## Longed For

The CHG7 promotion, then removal of `observe` before stable `0.0.1`.

## Closed

CHG7 is closed on its collector. No npmjs publication, ruleset, WIRE or migration was done or implied.
