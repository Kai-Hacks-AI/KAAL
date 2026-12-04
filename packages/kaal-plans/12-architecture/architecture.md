---
id: ARCH
guid: 21e8f15a-63bd-4e25-975b-86e59e7ca72d
---

# Architecture

## Components

Each is a file in [components/](components/), with `id` and `guid`.

- **guide** is the Skill: how an agent writes planning content (REQ1 to REQ4).
- **reference** is `references/plan.md`: the planning standard, in one page (REQ1 to REQ4, NFR1).
- **script** is `kaal-plans ready <change-dir> --results <results.json>`: it reports per Change whether the structure is ok and each block's Case outcome, with no verdict and exit 0 unless the tool fails (REQ4, NFR1).
- **conformance** is the Cases P1 to P4 with their shared fixture: they check a package's gaps and prerequisites against the reference (REQ1 to REQ4).

## Dependencies (named, hard)

- Supplier: Node >=24, which runs the Cases as TypeScript with erasable syntax.
- Consumer: none. A consumer meets kaal-plans by installing the Skill and running the Cases through its Observer.

## Interfaces (roles, unnamed)

- **Author** writes the planning content by the Skill.
- **Container** holds that content: where gaps and prerequisites live, how elements are identified and linked, where target and change-only Cases live. kaal-plans does not define it; it needs it as a supplier (a need, not a dependency).
- **Observer** runs Cases and reports what it saw. kaal-plans defines the shape it reads: a results file `{ "cases": { "<case guid>": "GREEN" | "RED" | "UNKNOWN" } }`, where a Case missing from the file, or one that crashed, is UNKNOWN. kaal-plans reads the file it is passed, never imports or runs an Observer, and tests only with fixture results. Whether a given Observer's report fits is that Observer's own check.
- **Judge** takes that report and decides blocked, ready or done. It is not part of kaal-plans.
- **Installer** places the Skill where an agent finds it. It is not part of kaal-plans.

## Contract

The standard in `references/plan.md` and the Cases' target, set by `KAAL_PLANS_TARGET` (a package directory). No import connects kaal-plans to another capability.
