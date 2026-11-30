# C69 change

## What is built (in the DO)

`engineering/placement/package-scope/scope.mjs`, pure: `judgeScope({ names, allowed })`, where `names` is the `name` of every `packages/*/package.json` and `allowed` is the ratchet list (names that may stay unscoped today). The caller reads the files.

- A name that starts with `@kaihacksai/` passes.
- An unscoped name that is in `allowed` passes.
- An unscoped name not in `allowed` fails: a new unscoped package.
- A name in `allowed` that is now scoped, or no longer exists, fails as a stale allowance, so the list can only shrink.
- A package.json without a name is UNKNOWN.

The ratchet list starts as the seven names above, next to the control. It grows only through a PLAN (Kai's red path rule).

One new Case: T1977 (F267), RED in this PLAN (`.red.mjs`), because `scope.mjs` does not exist yet.

## Not here

No rename, no workflow, ruleset, WIRE or flag. The control is a source judge; wiring it into a lane is a later step with its own go.
