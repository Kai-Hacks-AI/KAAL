# ACT - kaal-plans CHG14, the PLANS command verifies itself and its standards

This retrospective covers [PLANS CHG14](../../../../../../../packages/kaal-plans/02-changes/CHG14/plan.md): the PLAN [#5137](https://github.com/Kai-Hacks-AI/KAAL/pull/5137) (amended by [#5145](https://github.com/Kai-Hacks-AI/KAAL/pull/5145)) and the DO [#5149](https://github.com/Kai-Hacks-AI/KAAL/pull/5149). `kaal-plans verify self` runs the self-check Cases the Skill ships in `cases/` and is PASS only when every expected Case ran and passed; `verify standard <template>` is UNKNOWN with `NO_VERIFIER` until PLANS defines a standard plan. GAP1, GAP2 and their change Cases TC53 and TC54 were kept through the DO and retire here, their history in the PRs above.

## Liked

The Cases of the shipped self-check need no source tree and no fixture, so the same Case runs in the repository and in an installed package. Making the failing-Case test create `cases/` first kept TC51 RED for the right reason.

## Learned

- A command installed through a package bin is started through a symlink: files beside the script must be found from the script's own location, not from the invoked path. The first scratch run in a consumer caught this as UNKNOWN, and the DO fixed it.
- A Case shipped inside the Skill is not found by the `11-requirements/*.test.ts` glob: `test:source` names it with its own pattern, and TC27 stayed GREEN without a change.

## Lacked

`verify standard` has no verifier because PLANS defines no standard plan yet; the readiness record and the `02-plans` scope are still missing. That Pick and Pack deliver `cases/` is PACKAGES' to report; it was observed in a scratch copy only. `test:changes` stays RED on the old C1 work (G2, G3, B1, B3, B4).

## Longed For

The `02-plans` scope with its own `release.conf` (roadmap S3), the scorer reconciled and RH2 re-pinned, then the plan model of rc.1 with `verify standard amend`.
