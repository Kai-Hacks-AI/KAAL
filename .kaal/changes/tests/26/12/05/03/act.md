# ACT - kaal-tests CHG7: verify is the public command

This retrospective covers [CHG7](../../../../../../../packages/kaal-tests/02-changes/CHG7/plan.md).

## Liked

The supplier block resolved cleanly: SHARES' three Cases read GREEN once its package is built, and the frozen `observer@1` reports made equality with `observe` checkable.

## Learned

- A supplier's Cases can read RED on a fresh checkout only because its `dist` is not built; the observation needs the build first.
- The alias keeps consumers GREEN without any edit to them.

## Lacked

The script is installed standalone, so it carries the help text in the SHARES shape instead of importing SHARES. How a consumer-installed script depends on SHARES at runtime is open. The exit code of `verify` stays that of `observe` (0 when a report is produced); mapping it to SHARES' 0 to 3 would change the contract of consumers and needs its own decision. The actual consumer Cases (CHANGES, PACKAGES) were not found in this checkout to run; the alias is the guarantee.

## Longed For

The CHG7 promotion, then removal of `observe` before stable `0.0.1`.

## Closed

CHG7 is closed on its collector. No npmjs publication, ruleset, WIRE or migration was done or implied.
