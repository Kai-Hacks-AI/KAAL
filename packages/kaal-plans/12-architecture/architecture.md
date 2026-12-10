---
id: ARCH
guid: 21e8f15a-63bd-4e25-975b-86e59e7ca72d
---

# Architecture

## Components

Each is a file in [components/](components/), with `id` and `guid`.

- **guide** is the Skill: how an agent writes planning content (REQ1 to REQ5).
- **reference** is `references/plan.md`: the planning standard, in one page (REQ1 to REQ5, NFR1).
- **script** is `kaal-plans ready <change-dir> --results <results.json>`: it reads the Change and the results, and gives a readiness verdict (ready or not ready) with the structure and each block's Case outcome as reasons. UNKNOWN is never ready. Exit 0 ready, 1 not ready, 2 the tool failed. It writes no status (REQ4, NFR1).
- **conformance** is the Cases P1 to P5 with their shared fixture: they check a package's gaps and prerequisites against the reference (REQ1 to REQ5).

## Dependencies (named, hard)

- Supplier: Node >=24, which runs the Cases as TypeScript with erasable syntax.
- Consumer: none. A consumer meets kaal-plans by installing the Skill and running the Cases through its Observer.

## Interfaces (roles, unnamed)

- **Author** writes the planning content by the Skill.
- **Container** holds that content: where a Change lives and what is in its folder (gaps, blocks, the change Cases). kaal-plans does not define it; it needs it as a supplier (a need, not a dependency).
- **Observer** runs Cases and reports what it saw. kaal-plans defines the shape it reads: a results file `{ "cases": { "<case guid>": "GREEN" | "RED" | "UNKNOWN" } }`, where a Case missing from the file, or one that crashed, is UNKNOWN. The Observer reports, beside `cases`, `"execution": { "<case guid>": "succeeded" | "failed" | "not-run" }` and `"complete": true | false` (the TESTS Observer report, whose contract TESTS owns). PLANS owns the readiness judgement: a Case counts GREEN or RED only when `cases` says so, its execution is `succeeded` and `complete` is true; a missing or failed fact is UNKNOWN. Cases are found in every TESTS format (`.test.ts`, `.test.mjs`, `.test.js`). kaal-plans reads the file it is passed, never imports or runs an Observer, and tests only with fixture results. Whether a given Observer's report fits is that Observer's own check.
- **Judge** takes the readiness verdict and enforces it, for example by refusing a DO in CI. It is not part of kaal-plans.
- **Installer** places the Skill where an agent finds it. It is not part of kaal-plans.

## Own input

What kaal-plans reads, stated by kaal-plans: a `guid` in the frontmatter of every element; `verifies: [guid]` on a Case; `targets: [guid]` on a gap; a gap or block is a file under the Change's `gaps/` or `blocks/`; a change Case lives inside the Change folder and a target Case outside it. Element identity is not requested from anyone.

## Contract

The standard in `references/plan.md` and the Cases' target, set by `KAAL_PLANS_TARGET` (a package directory). No import connects kaal-plans to another capability.
