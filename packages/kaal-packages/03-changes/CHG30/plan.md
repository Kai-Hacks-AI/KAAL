# PLAN - CHG30, Confirm compares a descriptive publisher declaration by correspondence

## Intent

Engineering CHG37 (#4697) has BLK2 on PACKAGES Confirm, STOP 1 for publishing: the rc.1 authorization declares the trusted publisher descriptively (GitHub Actions, the repository, `kaal-publishing.yml`), and the registry states it as opaque identifiers ({id, oidcConfigId}) plus `_npmUser` GitHub Actions. Confirm compares by equality (`ship.ts`), so it can only FAIL. The CPO recommends keeping the authorization descriptive. This is that narrow need only: no wider PACKAGES restart, no change to Pick, Pack, Ship or any other Confirm check.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-descriptive-publisher-correspondence.md) | `trustedPublisher` declared and shown are compared by equality, so a descriptive declaration always FAILs. | Compared part by part (REQ29): agree, contradict (FAIL), or not stated by any observation (UNKNOWN, named). Declared identifiers compare equal. |

Change Case: [TC74](gaps/GAP1-descriptive-publisher-correspondence.case.test.ts), RED until the DO. Requirement [REQ29](../../11-requirements/req29.md).

## What can and cannot be established (stated limit)

The registry's own record of the publisher is only {id, oidcConfigId}. It does not say which repository or workflow they stand for, and that mapping is not public. So by correspondence:

- The **provider** can be compared: `_npmUser` states GitHub Actions. How npmjs words that is HOSTS' knowledge (BLK1), not PACKAGES'.
- The **repository** and **workflow** can be compared only against an observation that states them, such as the content of the provenance. Until HOSTS can observe it (BLK1; the same ground as Engineering CHG37 BLK1), they stay UNKNOWN and are named. A rc.1 Confirm therefore ends UNKNOWN, not FAIL, and not PASS: the declaration is never proof, and an unobservable part is never reported as agreement.
- **Identifiers** the authorization chooses to add (`id`, `oidcConfigId`) are compared for equality.

If the Owner prefers to keep the authorization to the registry's own identifiers instead, no PACKAGES change is needed: that is the equality that exists today. This PLAN follows the CPO recommendation.

## Does not break current plans

Only the `trustedPublisher` comparison in Confirm changes. CHG26, CHG27 and CHG29 are untouched. The Ship and Pack receipts, the lifecycle rules of CHG28 and the `npmUser` and `approver` comparisons keep their behaviour and Cases. No WIRE, permission, ruleset or publication is part of this Change.

## Needs

- [BLK1](blocks/BLK1-hosts-states-the-publisher-descriptively.md): HOSTS states the publisher descriptively. The DO waits for it on main.
