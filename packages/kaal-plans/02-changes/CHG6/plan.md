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

## Because

The rows read the package's own scripts. Without them the consumer cannot say PASS, and a missing declaration is UNKNOWN, never a pass.

## Status

DO landed: `package.json` declares `test:source` and `test:changes`. GAP1 is closed and removed with its change Case TC28. The requirement Case TC27 (REQ13) now passes. BLK1 stays UNKNOWN: it is the consumer's own evidence and follows the DO.
