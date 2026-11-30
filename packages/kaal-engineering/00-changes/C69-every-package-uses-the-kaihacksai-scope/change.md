# C69 change

## What is built (in the DO)

`engineering/placement/package-scope/scope.mjs`, pure: `judgeScope({ names, allowed, previous, exceptions })`, where `names` is the `name` of every `packages/*/package.json`, `allowed` is the exception list on the head (names that may stay unscoped today), `previous` is the same list on the base, and `exceptions` is the names the Owner has explicitly excepted (empty by default). The caller reads the files.

- A name that starts with `@kaihacksai/` passes.
- An unscoped name that is in `allowed` passes.
- An unscoped name not in `allowed` fails: a new unscoped package.
- A name in `allowed` that is now scoped, or no longer exists, fails as a stale allowance, so the list can only shrink.
- A name on `allowed` that is not on `previous` and not in `exceptions` fails: the list only shrinks. A PLAN cannot grow it; only an explicit Owner exception can.
- A package.json without a name, or an unreadable `previous`, is UNKNOWN.

The exception list starts as the seven names above, next to the control. It only shrinks: unlike the red lists, a PLAN does not authorise growth here. A new unscoped package needs an explicit Owner exception (CPO review, 30 Nov).

One new Case: T1977 (F267), RED in this PLAN (`.red.mjs`), because `scope.mjs` does not exist yet.

## Not here

No rename, no workflow, ruleset, WIRE or flag. The control is a source judge; wiring it into a lane is a later step with its own go.
