---
id: ARCH
guid: 21e8f15a-63bd-4e25-975b-86e59e7ca72d
---

# Architecture

## Components

Each is a file in [components/](components/), with `id` and `guid`.

- **guide** is the Skill: how an agent writes planning content (REQ1 to REQ3).
- **reference** is `references/plan.md`: the planning standard, in one page (REQ1 to REQ3, NFR1).
- **conformance** is the Cases P1 to P3 with their shared fixture: they check a package's gaps and prerequisites against the reference (REQ1 to REQ3).

## Dependencies (named, hard)

- Supplier: Node >=24, which runs the Cases as TypeScript with erasable syntax.
- Consumer: none. A consumer meets kaal-plans by installing the Skill and running the Cases through its Observer.

## Interfaces (roles, unnamed)

- **Author** writes the planning content by the Skill.
- **Container** holds that content: where gaps and prerequisites live, how elements are identified and linked, where target and change-only Cases live. kaal-plans does not define it; it needs it as a supplier (a need, not a dependency).
- **Observer** runs the Cases against a consumer's package and reports what it saw.
- **Judge** takes that report and decides blocked, ready or done. It is not part of kaal-plans.
- **Installer** places the Skill where an agent finds it. It is not part of kaal-plans.

## Contract

The standard in `references/plan.md` and the Cases' target, set by `KAAL_PLANS_TARGET` (a package directory). No import connects kaal-plans to another capability.
