# ACT - kaal-plans CHG8, PLANS declares its Skill in the build

This retrospective covers [PLANS CHG8](../../../../../../../packages/kaal-plans/02-changes/CHG8/plan.md): the PLAN [#4922](https://github.com/Kai-Hacks-AI/KAAL/pull/4922) and the DO [#4942](https://github.com/Kai-Hacks-AI/KAAL/pull/4942). The build declares the `kaal-plans` Skill and `files` lists `skills/kaal-plans/`. GAP1 and its change Case TC34 were kept through the DO and retire here, their history in the PRs above.

## Liked

The CPO's two holds on the first plan sharpened the scope: the Change declares the Skill only, and the consumer's AGENTS.md is a need on PACKAGES, not something PLANS invents.

## Learned

- A convention owned by a supplier is stated as a need (BLK2) and adopted after the supplier's PLAN is approved; PLANS does not pre-empt it.
- PACKAGES' REQ10 already supplies the Skill declaration, so BLK1 needs no PACKAGES change, only evidence that Pick assembles it.

## Lacked

BLK1 (Pick assembles `skills/kaal-plans/`) and BLK2 (consumer AGENTS.md convention, PACKAGES PLAN #4940 not yet approved) are UNKNOWN. The assembled Skill is unverified, and the delivered AGENTS.md is not in place. No eval definition exists. `test:changes` stays RED on the old C1 work (G2, G3, B1, B3, B4).

## Longed For

A packed tarball of PLANS that holds `skills/kaal-plans/SKILL.md`, then a PLANS eval definition that passes `kaal-guides verify eval --definition`, then a Change that adopts PACKAGES' AGENTS.md convention once approved.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset, WIRE or migration was done.
