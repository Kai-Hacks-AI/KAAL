# ACT - kaal-tests CHG7: verify is the public command

This retrospective covers [CHG7](../../../../../../../packages/kaal-tests/02-changes/CHG7/plan.md).

## Liked

The supplier block resolved cleanly: SHARES' three Cases read GREEN once its package is built, and the frozen `observer@1` reports made equality with `observe` checkable.

## Learned

- A supplier's Cases can read RED on a fresh checkout only because its `dist` is not built; the observation needs the build first.
- The alias keeps consumers GREEN without any edit to them.
- A bundled dependency must load lazily: an eager import broke `run` in the installed copy and the eval caught it (5/8).

## Lacked

The tarball in `vendor/` is the same verified SHARES tarball PACKAGES vendored (same file, same integrity), so one SHARES artifact serves every consumer; it is replaced by the npmjs dependency when that lands. `kaal-tests init` now installs the bundled SHARES beside the deployed script (`.kaal/kaal-tests/node_modules`), so the invocation the Skill recommends, `help` and `verify` from the installed script, works; `npm test` packs, installs, runs `init` and then `run`, `help` and `verify` through the installed script. `test/consumer.test.mjs` fails when run with `node --test` directly because it needs `npm_execpath`; `npm test` is the supported way.

## Consumer and manifest check

Existing consumers were run against the new commands, and the `observe` alias remains in place for them: PACKAGES' C4 B1 conformance Case reads the report of `observe` and of `verify` (byte-identical) and is GREEN with both; the CHANGES block Cases (C1 B1 `support.ts`, and the gap evidence of C2 and C3) read the same JSON from `KAAL_OBSERVER_REPORT`, and CHANGES' `supplierOutcome` reads GREEN from both the `observe` and the `verify` report of one Case; the report schema `observer@1` is unchanged. The manifest follows the CHG13 pattern: `package.json` names SHARES by the plain version `0.0.1-rc.0`, and the lockfile resolves it to the vendored verified tarball (`npm ci --offline` and `npm ls` are valid; `npm test` passes).

## Longed For

The CHG7 promotion, then removal of `observe` before stable `0.0.1`.

## Closed

CHG7 is closed on its collector. No npmjs publication, ruleset, WIRE or migration was done or implied.
