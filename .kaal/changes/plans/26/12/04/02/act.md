# ACT - kaal-plans C3 on Case rules

This retrospective covers [PLANS C3](../../../../../../../packages/kaal-plans/02-changes/C3/plan.md), delivered in [#3899](https://github.com/Kai-Hacks-AI/KAAL/pull/3899) after the PLAN [#3897](https://github.com/Kai-Hacks-AI/KAAL/pull/3897).

## Liked

Kai's rulings arrived as short sentences and became three checkable rules: one context per Case, Cases beside every target they verify, and requirement Cases that test the What through the public interface. The earlier lesson held: Case text was settled in the PLAN, so the DO changed no Case.

## Learned

- A rule that cannot be checked from the files (the public interface) belongs in Skill guidance and review, not in a source-path scan; the CPO caught that scan before it landed.
- A gap's change Case tests the delta itself and does not execute a target Case. The older helper `gapOpen` still executes Cases and stays transitional.
- Moving Cases is safe when consumers find a supplier Case by guid and not by path: CHANGES B2 was unaffected.

## Lacked

The readiness script, so P4 and P8 stay RED. Nothing in C3 is on `main` yet. The Windows acceptance run failed once on an unrelated kaal-review scenario ("not empty" in a temp directory) while the PR was open; this Change did not touch it.

## Longed For

PLANS C3 on `main`, then the C1 DO: the readiness script, the Skill and the shippable package, plus the rework of the transitional helpers as its own small Change.

## Closed

The Change is closed on its collector. What `main` teaches after the promotion is not claimed here. No npmjs publication, ruleset, WIRE or migration of other packages was done or implied.
