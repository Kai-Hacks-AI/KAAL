---
id: ARCH
guid: 21e8f15a-63bd-4e25-975b-86e59e7ca72d
---

# Architecture

## Components

Each is a file in [components/](components/), with `id` and `guid`.

- **guide** is the Skill: how an agent writes a Change (REQ1 to REQ6).
- **reference** is `references/change.md`: the standard for `02-changes`, in one page (REQ1 to REQ6, NFR1).
- **conformance** is the Cases P1 to P6 with their shared fixture: they check a package against the reference (REQ1 to REQ6).

## Dependencies (named, hard)

- Supplier: Node >=24, which runs the Cases as TypeScript with erasable syntax.
- Consumer: none. A consumer meets kaal-plans by installing the Skill and running the Cases through its Observer.

## Interfaces (roles, unnamed)

- **Author** writes a Change by the Skill.
- **Observer** runs the Cases against a consumer's package and reports what it saw.
- **Judge** takes that report and decides blocked, ready or done. It is not part of kaal-plans.
- **Installer** places the Skill where an agent finds it. It is not part of kaal-plans.

## Contract

The standard in `references/change.md` and the Cases' target, set by `KAAL_PLANS_TARGET` (a package directory). No import connects kaal-plans to another capability.
