---
id: CHG8
guid: 4e350fb5-e370-43da-98fe-9ae9707d008f
---

# PLAN (parked) - HOSTS enables the Publisher

## Why

The Publisher App creates release tags as an automation step. Kai (2026-12-07): not needed now, to be done after the learning from the manual BOOTS 0.0.1-rc.0 publication. This Change is a placeholder so that what the Publisher needs from the Owner has a home that is not a target. **Parked: no DO, no WIRE, no App creation is authorized.**

## Needs a person to supply (blocks)

- [BLK1](blocks/BLK1-publisher-app-id-recorded.md): the Owner has created the KAAL Publisher App and recorded its App id. Its block Case reads `kaal-hosts publisher identity` and is UNKNOWN until the id is recorded (it moved here from TC3 of REQ3, CHG7).

## When unparked

Gaps, the declaration of the App id, its verification against GitHub (`create-tag` already proves it before a token exists), the ruleset bypass actor (a separate Owner go) and the key storage rule (target-actor-overview.md) are planned then. The creation instructions are in `/mnt/project-files/hosts/publisher-app-creation.md`.

## Withdrawn by CHG13

HOSTS knows no Publisher (Kai, 2026-12-08). The Publisher block Case TC22 (BLK1) and its BLK1 declaration moved to the consumer of the Publisher (Engineering CHG18) with the Publisher's declaration and logo, and is no longer a HOSTS Case.
