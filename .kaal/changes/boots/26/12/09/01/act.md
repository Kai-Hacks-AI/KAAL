# ACT - KAAL BOOTS CHG12, the BOOTS Cases reach PACKAGES through its public command entry

This retrospective closes CHG12 of `@kaihacksai/kaal-boots@0.0.1-rc.0`: the PLAN and the DO [#4537](https://github.com/Kai-Hacks-AI/KAAL/pull/4537). Nothing is published and nothing is claimed about main before the promotion. Evidence stays in the Cases and in the DO record, not in this file.

## Liked

The Change stayed as small as its PLAN: one fixture line, no BOOTS source, requirement or Skill change. TC47 was RED on the PLAN and GREEN after the DO, and it tests the delta only (no path to a PACKAGES script in any BOOTS Case or fixture). Reading the command from the installed `bin` entry follows the PACKAGES contract, so BOOTS no longer depends on how PACKAGES lays out its source.

## Learned

A Case that builds BOOTS depends on every other Change that makes the packed BOOTS work, so on a collector cut from main a small Change cannot show the wider Cases GREEN: TC1 and TC2 fail here only because CHG10 is on its own collector. I said so in the DO and did not make them GREEN. A claim that a SYNC had put CHG10 and CHG12 on the collector was wrong when checked; the order of promotions decides what runs where.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| TC1 and TC2 are GREEN with the `bin` lookup | UNKNOWN | CHG10 and CHG12 on one tree. The `bin` lookup was not run on the CHG10 tree. |
| BOOTS builds through PACKAGES after CHG25 | UNKNOWN | CHG25 is not on main; `bin` is the contract that Change keeps. |
| CI shows TC47 and the BOOTS Cases GREEN | UNKNOWN | Not observed on CI. |

## Longed For

Promotion of CHG10 and CHG12 so the BOOTS Cases run together on main.
