# Guard: audit and enforce (PLAN)

Capability: Guard. `guard/C233`, Cases `guard/T1932` and `guard/T1933` (ids from Core).
Collector: kaal/guard/audit-mode, cut from the C228 collector (it changes `ask`). Destination: main after guard/C228, queued behind the 2 Dec delivery.

## Request

Kai: audit mode is one element of Guard. A repository adopting a guard needs to see what it would hold before it holds anything. Today `ask` always answers allowed, held or cannot judge, and exits 0, 1 or 2. Nothing separates "answer and report" from "hold".

## Change

PLAN of the boundary, travelling alone: guard/T1932 and guard/T1933 in engineering/guard/testing.md, the Change row in engineering/guard/change.md and the RED file engineering/guard/acceptance/audit-mode.red.mjs.

1. **A mode in the declaration.** A guard entry may carry `"mode": "audit"` or `"mode": "enforce"`. A missing mode is `enforce`, so nothing existing changes. Any other value is cannot judge naming the value.
2. **Stacking.** Declarations stack as before, and the strictest wins: `enforce` wins over `audit`. The mode of the answer is the strictest mode of the declarations that judged it.
3. **What audit changes, and only that.** The whole answer (answer, route, routes, reason, next) is identical in both modes. In audit, a held answer carries exit 0 and, on ci, a `::warning` annotation with the same text instead of `::error`. The answer itself stays `held`, and the reason says it is audit.
4. **Cannot judge is never softened.** A missing fact, record, judge or declaration is cannot judge, exit 2 and loud in both modes. Audit never turns an unknown into allowed.
5. **Guard only reads the mode.** Whether a declaration is in audit or enforce, and any switch of it (a declaration change, or a flag), is the owner's; flags are Engineering's and the wiring is Release's, each with its own go. Guard holds no flag and wires nothing.

## Verification

- guard/T1932: with `mode: audit` a held answer is still `held` with the same reason and next step, carries exit 0, and on ci carries a warning annotation, while the same declaration with `mode: enforce` or no mode exits 1 with the error annotation; an unknown mode is cannot judge naming it.
- guard/T1933: of nested declarations the strictest mode wins (an enforce nested in an audit enforces and the reverse stays enforce), and cannot judge keeps exit 2 and the error annotation in audit.

## Scope

Narrow. `ask.mjs` changes in one place, within the Skill's two scripts (guard/F19, guard/T45); a short SKILL.md section. No flag, no WIRE, no CI change, no judge.

## Boundary

No WIRE, no ruleset edit, no retirement.
