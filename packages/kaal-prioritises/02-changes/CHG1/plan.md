# PLAN - kaal-prioritises rc0: order competing investments, on its own

## Why

Competing investments (Products, Releases, Changes, ideas) are ordered today by a hand-kept page (#4152, not for merge) whose order drifts from what is declared. The CPO amendment on #4161 fixes the scope: PRIORITISES owns **portfolio mechanics** and must deliver value **independently**, without PLANS or any other peer. Reference resolution and own-intent checks are generic planning mechanics owned by PLANS; they are no longer part of this PLAN. PRIORITISES is distinct from STRATEGISES (strategic direction), CURATES (backlog ideas) and PLANS (the common artifact).

## What

A minimal capability, two requirements. The examples below are suggestions, not mandated design.

- [REQ1](11-requirements/REQ1.md): `kaal-prioritises order <candidates-dir> --method <name>` orders candidates by a method the **consumer selects**; there is no default. The first supported method is `value-cost` (rank by declared `value / cost`, highest first, ties by `id`), deterministic. It is a valid first method, not the universal definition of prioritisation, and no other method is implemented now.
- [REQ2](11-requirements/REQ2.md): a missing required input of the selected method (for `value-cost`, a usable `value` or `cost`), or no method selected, is UNKNOWN: never ranked, never defaulted, no order stated.

Input is plain Markdown files with front matter; output follows the SHARES contract (exit 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR) with the ranking in `detail`. The one KAAL dependency is **SHARES** (foundational, like HOSTS): PRIORITISES consumes it for the result envelope, exit codes and help and never reimplements that contract. It has no dependency on PLANS, CHANGES, RELEASES or any other peer capability.

## Consumer context, not a dependency

The planning hierarchy (Product Portfolio Plan, Product Plans, Release Plans, Change Plans; intent flows down, evidence flows up) is context for **consumers**. A consumer such as Engineering composes PRIORITISES with the plan capabilities to order the candidates of any level and gets value PRIORITISES alone does not give; the composition belongs to the consumer, provisionally under `engineering/prioritises/` (unnumbered), and nothing is created there by this PLAN. Product priorities stay with the Owner/CPO and technical design with the CTO; PRIORITISES orders what they declare and decides nothing.

## Where

`packages/kaal-prioritises/02-changes/CHG1` holds intent, requirements, gaps and Cases. The DO would add `13-source` (TypeScript, built to `dist`), `package.json` (`0.0.1-rc.0`, `next`) and `AGENTS.md`.

## Requirements, gaps and Cases

| Requirement | Gap | Case |
|---|---|---|
| REQ1 | GAP1 | TC590 |
| REQ2 | GAP2 | TC591 |

Both Cases are RED today because the package and `order` do not exist. A gap is open while its Case is RED. Each Case reaches the package only through the built command.

## Out of scope

Methods other than `value-cost` (consumers may add them later as separate Changes), method and criteria policy (consumer), negotiation and commitment mechanics, any reference resolution or plan semantics (PLANS), a Skill, the consumer composition, migration of the #4152 page, promotion, WIRE and publication. This PLAN authorizes no DO; the DO needs the PLAN merged and its blocks GREEN.
