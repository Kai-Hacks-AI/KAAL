---
id: PLN6
guid: 3ab8bf15-d2f9-4a64-a67c-4efb66921bd4
---

# PLAN CHG6 - kaal-plans can be verified by a consumer's workflow

## Intent

PLANS plans; it does not do. It declares what a plan is and what makes it ready, and it states what a consumer needs to verify the package. A consumer's standard workflow (Engineering's `verify plans self`, `verify plans change`, `verify plans standard`) runs the package's own Cases through the scripts the package declares: `test:source` for the Cases outside the changes folder and `test:changes` for the Cases of the Changes. PLANS declares them. PLANS does not wire them and does not know the workflow.

## Two artifacts

CHG6 (`change.md`) and PLN6 (`plan.md`) are two distinct artifacts with different semantics. The Change is CHANGES' (it moves current to target and closes gaps); the plan is PLANS' (what must hold before the work can go ahead). They share a folder today and nothing else. PLANS reads no Change and CHANGES reads no plan.

## Gap

GAP1: the package declares neither script today. Target REQ13, target Case TC27, change Case TC28.

## Scope

PLAN only. The DO adds the two scripts to `package.json` and nothing else: no change to the readiness script, the Skill or the existing Cases. The verb change (`verify <plan.md>`, a plan that reads no Change, `blocks:` on blocks) and the removal of gaps from the plan content are separate Changes, taken after this one; they are not needed for a consumer's rows.

## Needs

| Block | Need | Owner |
| --- | --- | --- |
| [BLK1](blocks/BLK1-consumer-rows-for-plans.md) | The consumer's workflow shows the `KAAL plans` rows on a pull request: identify, the information rows, prepare, verify self, change and standard. | Engineering |

## Amendment 1 (CPO review of the DO, #4787)

A gap is not removed in the DO. GAP1 and its change Case TC28 stay through the DO and are retired at the ACT, history kept. What a closed gap or a delivered Change means is CHANGES' to define; PLANS does not restate it. REQ2 is amended to state only what PLANS does on the evidence: a GREEN change Case is not a finding, so P2 stops reporting the gap as stale and nothing else. New target Case TC30 (fixture `closedgap`) calls the check itself and is RED until the DO changes it. It changes no existing Case text. The DO restores GAP1 and TC28 and carries that check change, no more.

## Because

The rows read the package's own scripts. Without them the consumer cannot say PASS, and a missing declaration is UNKNOWN, never a pass.
