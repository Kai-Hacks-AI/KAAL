# ACT - GUIDES CHG14, the Skill standard teaches how to reproduce and fix a failing CI row

This retrospective closes CHG14 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4676](https://github.com/Kai-Hacks-AI/KAAL/pull/4676) and the DO [#4688](https://github.com/Kai-Hacks-AI/KAAL/pull/4688), on a collector cut from main. Nothing is published or wired.

## Liked

The principle fit the standard without touching the command or any other capability's Skill. The CPO's correction before the DO, that the Skill a failing row points to need not belong to the row's owner, made REQ12 more general than the first draft, and cost one small PLAN amendment.

## Learned

A structural Case can only show that the teaching is present. The first draft of the reference said "never the check" while the Case expected "never edit the check"; wording-sensitive Cases like this are a signal that the Case is measuring text, not effect. Effect is a rehearsal question.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| The teaching works: an agent given only the failure line and the Skill reproduces and fixes a seeded failure | unproven | an agent rehearsal, which needs the Owner's separate go |
| The failure line of a row names the Skill | not GUIDES' | Engineering's workflow PLAN and the Owner's go for any WIRE |
| Other capabilities' Skills teach their own failures | not GUIDES' | each owner adopts REQ12 when it next edits its Skill (no sweep) |

## Longed For

Promotion of this collector to main, then the CHG11 DO's promotion and CHG8 (`verify self`).
