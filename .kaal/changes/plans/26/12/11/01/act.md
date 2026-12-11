# ACT - kaal-plans CHG7, PLANS answers the first step of BASS

This retrospective covers [PLANS CHG7](../../../../../../../packages/kaal-plans/02-changes/CHG7/plan.md): the PLAN [#4898](https://github.com/Kai-Hacks-AI/KAAL/pull/4898) and the DO [#4907](https://github.com/Kai-Hacks-AI/KAAL/pull/4907). The package now ships an `AGENTS.md` that points to the Skill source. GAP1 and its change Case TC32 were kept through the DO and retire here, their history in the PRs above.

## Liked

The Change was one file and one manifest line, and the CPO's review made its claim exact: a source link that resolves, nothing about the installed package. CHG6's lessons held: keep the gap through the DO, no declared status, the DO record carries the evidence.

## Learned

- A promotion deletes the collector, so a PR still open against it loses its base and shows a conflict. Merge `main` into it and retarget it to a fresh collector.
- After merging `main` into a branch cut from the old collector, retired files return as the branch's own additions; check the diff against `main` and remove them.

## Lacked

The Skill is not declared in the build, so no installed `skills/kaal-plans/SKILL.md` exists and the `skill` and `script` arms of a PLANS eval have nothing to give; the installed link is unverified and package readiness is not claimed. No eval definition exists. `test:changes` stays RED on the old C1 work (G2, G3, B1, B3, B4) and the CHG4 release Cases are UNKNOWN. BLK1 of CHG6 (Engineering's `KAAL plans` rows) is UNKNOWN until their workflow and WIRE exist.

## Longed For

The Skill declared in the build as its own Change, then a PLANS eval definition that passes `kaal-guides verify eval --definition`, then Engineering's rows on a pull request that touches PLANS.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset, WIRE or migration was done.
