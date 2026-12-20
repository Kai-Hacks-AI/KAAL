---
id: PLN13
guid: e3155ed2-01ec-475f-aba2-08c2fea581c9
---

# PLAN CHG13 - a plan file is judged alone

## Intent

Plans travel alone on their own route (the roadmap's S2, S3), and Engineering's `KAAL plans` row has to verify a plan file without a Change in sight. Today PLANS reads a plan only through a Change folder (`ready <change-dir>`), and nothing reads `kind`. PLANS adds `kaal-plans verify <plan.md>`: it reads that one file and says whether it is a well-formed plan. It judges structure, not readiness: readiness needs the plan's blocks and Cases and stays with `ready` until the plan model (rc.1).

CHG13 (`change.md`) and PLN13 (`plan.md`) are two distinct artifacts with different semantics; PLANS reads no Change.

## Gap

GAP1: no command judges a plan file on its own. Target REQ20, target Cases TC47 and TC48, change Case TC49.

## Scope

PLAN only. It adds REQ20, Cases TC47 and TC48 with their fixtures (`11-requirements/fixtures/verify/`), and the change Case TC49. They are RED until the DO, except two guards of TC48 (a missing or extra argument is an ERROR before and after). The DO adds the `verify` command to the one command of the Skill, adds it to the usage and `help`, and updates the Skill text; it changes no other behaviour. Not in scope: `verify self` and `verify standard` (their own Change), `ready` on a plan file, steps, blocks and dependencies of a plan, discovering plans by `kind` across a folder (`list`), and what the planning route or the `KAAL plans` row do with the result.

## Because

A plan that can be judged alone can be delivered alone, and the prototype check in CI can be replaced by the command that owns the meaning of a plan.
