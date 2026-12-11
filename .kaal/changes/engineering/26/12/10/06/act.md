# ACT - Engineering CHG34: the releases Pick installs the package, and a Pick says one line

This retrospective covers [CHG34](../../../../../../../engineering/.kaal/02-changes/CHG34/plan.md): PLAN [#4664](https://github.com/Kai-Hacks-AI/KAAL/pull/4664), amendments [#4679](https://github.com/Kai-Hacks-AI/KAAL/pull/4679) (the Skill pointer) and [#4704](https://github.com/Kai-Hacks-AI/KAAL/pull/4704) (fail-closed), and DO [#4700](https://github.com/Kai-Hacks-AI/KAAL/pull/4700). `kaal-releases.yml` installs `packages/kaal-releases` before Pick (when it holds a lockfile), keeps the exit status of Pick, and stops on one line from `pick-line.sh`: `Pick <package>: ready-to-pack`, or `Pick <package>: <verdict> (<findings>) → skill kaal-packages`; a result that cannot be read, or a ready result of a Pick that exited unsuccessfully, is UNKNOWN, never ready. Pack is reached only when the exit status and the verdict both say success. TC610, TC611 and TC616 (three scenarios) are 9 of 9 GREEN; with the workflow Cases, 22 of 22. `.github/workflows/kaal-releases.yml` is unchanged: its WIRE needs the Owner's own go.

## Liked

- The CPO's fail-closed review was turned into a Case that runs the real step with PACKAGES stubbed, so the refusal is proven by execution and not by reading the source.

## Learned

- The first DO swallowed Pick's exit status (`|| true`) and judged the verdict alone. Two sources of truth must both say success before the next step runs.
- A Case added in a DO needs its narrow PLAN amendment first, even when the review asks for it.

## Lacked

- RELEASES CHG7 (#4663) content is on main but not on this collector; a SYNC may be needed before promotion. Other workflows still print bare exit codes: they adopt `pick-line.sh` in their own Changes, and CHG35's `message-shape.sh` judges the shape of every workflow message.

## Longed For

A shared harness that runs a workflow step with the runner's variables and fakes (proposed in the CTO response).

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. The WIRE of `.github/workflows/kaal-releases.yml`, the `route` row, `release.conf` and the ruleset are separate steps, each with the Owner's own go.
