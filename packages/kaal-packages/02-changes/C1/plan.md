# PLAN - KAAL PACKAGES delivery

## Intent

[Intent](../../10-intent/intent.md), [requirements](../../11-requirements/requirements.md) and [architecture](../../12-architecture/architecture.md) describe the intended target. This PLAN proposes those elements. The collector behavior below is the implementation baseline. PACKAGES owns delivery machinery. The capability supplying the package keeps ownership of its contents.

## Current state and gaps

PACKAGES is on its collector. It has no published or promoted baseline on `main`. On the collector, [Pick and Pack already work through a temporary handoff](https://github.com/Kai-Hacks-AI/KAAL/pull/3800) and [Ship guidance exists](https://github.com/Kai-Hacks-AI/KAAL/pull/3802). The gaps compare that working baseline with the target:

- [G1 - Pick produces dist](gaps/G1-pick-dist.md)
- [G2 - Pack consumes dist](gaps/G2-pack-dist.md)
- [G4 - Ship gates delivery](gaps/G4-ship-gate.md)
- [G5 - Confirm observes delivery](gaps/G5-confirm-delivery.md)

## Status

**BLOCKED** for end-to-end delivery. The external inputs are [B1 - package declaration](blocks/B1-package-declaration.md), [B2 - destination and policy](blocks/B2-consumer-policy.md) and [B3 - delivery authorization](blocks/B3-delivery-authorization.md). Acceptance cases use controlled fixture inputs. The release trial requires the actual inputs. [B4 - TypeScript emission](blocks/B4-typescript-emission.md) applies when the target supplies TypeScript runtime sources.

## Verified by

The six cases in [requirements](../../11-requirements/requirements.md) define the evidence. These cases verify the target and stay with the package requirements. C1 records the current-to-target comparisons. T3 preserves handoff rejection and T6 preserves independent installation. Results against the proposed contract are UNKNOWN at PLAN. The first rehearsal uses TESTS [#3807](https://github.com/Kai-Hacks-AI/KAAL/pull/3807) to exercise Pick and Pack after the package declares its release contents. Its observer tests remain a separate launch gate. Ship and Confirm use an authorized local trial destination.

## Scope

PLAN only. The delivery contract is package-agnostic. The first DO can focus on the Pick and Pack interface without splitting this PLAN. No npmjs publication, production ruleset changes or migration of other packages is in scope.
