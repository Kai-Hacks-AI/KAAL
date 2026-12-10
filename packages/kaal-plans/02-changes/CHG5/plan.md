---
id: PLN5
guid: 121abccf-7e08-46fd-a858-54f5ceba8474
---

# PLAN CHG5 - a plan inside a Change folder carries its own identity

## Intent

CHANGES splits a Change folder into `change.md` (the Change itself, CHANGES' format) and `plan.md` (PLANS' content). PLANS states what `plan.md` carries: its own `id` and `guid` (for example PLN5), no Change id, no release pointer and no status. CHANGES decides nothing about plan.md's content. This Change follows its own rule: `change.md` holds CHG5, `plan.md` holds PLN5.

## Gap

GAP1: the readiness script does not check the rule, and the requirement does not exist. Target REQ12, target Case TC25, change Case TC26. Legacy Changes without `change.md` keep their identity in `plan.md` until next touched; no sweep.

## Scope

PLAN only. The DO makes the script flag a plan that carries a Change id or a status, and updates the planning reference. No migration of C1 to C4 or of CHG4.

## Status

DO landed: `kaal-plans ready` flags a plan inside a Change folder that lacks its own id and guid, carries the Change's id or guid, or holds a status or release pointer; the planning reference states the rule. GAP1 is closed and removed with its change Case. The requirement Case TC25 (REQ12) now passes.
