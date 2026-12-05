# ACT - PACKAGES supplies Node typings to declared builds

This retrospective covers [PACKAGES C6](../../../../../../../packages/kaal-packages/02-changes/C6/plan.md): the PLAN [#3890](https://github.com/Kai-Hacks-AI/KAAL/pull/3890), the dependency SYNC [#3910](https://github.com/Kai-Hacks-AI/KAAL/pull/3910) and the DO [#3911](https://github.com/Kai-Hacks-AI/KAAL/pull/3911). It supplies the typings need of BOOTS and CHANGES.

## Liked

The single public toolchain input of C5 paid off at once. The negative typings Cases needed no new interface: a toolchain directory with `@types/node` missing or at another version, supplied through `pick --compiler`, gives no successful receipt. The same fixture serves T8 and T10.

## Learned

- A toolchain directory a consumer supplies must be a `node_modules` directory holding the pinned packages with their transitive dependencies, such as `undici-types` for `@types/node`. Without that layout TypeScript cannot resolve the declarations, and the Skill reference now says so.
- A head that merges main is judged as a SYNC and may carry no other change. The DO had to wait for the SYNC to land on the collector and then go in as plain commits. The auto mode classifier also refuses a force-push of a PR's own head, so the DO moved to a new branch.
- Write each Case's negative obligation into the PLAN and keep it. A first attempt that dropped it was rightly held.

## Lacked

A real consumer build. BOOTS and CHANGES still carry their own typing shims until they declare a build and drop them. Ship and Confirm do not exist yet.

## Longed For

Promote C6, then let BOOTS and CHANGES drop their shims and declare their builds against `main`. Then continue with Ship.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
