# PLAN - kaal-tests rc0: an observer with a stated contract

## Why

`kaal-tests` on main runs one Node test and passes Node's output through. An agent cannot tell a failed assertion from a file that never loaded, so nothing a consumer composes with it (a judge, for example) can rely on the result. It also cannot be published as it is: it is not built, not evaluated and not shaped as the intended solution.

## Move: current to intended

Current truth is `packages/kaal-tests` on main (flat: `skills/`, `test/`). Intended truth is the package skeleton below, and this Change is the move. This folder holds the delta in the same 10 to 15 numbering.

```
packages/kaal-tests/
  00-strategy/  01-backlog/  02-changes/C1/
  10-intent/  11-requirements/  12-architecture/  13-source/  14-operations/  15-defects/
  20-learnings/   (repo only, never shipped; evals live in 20-learnings/rehearsals/RH<n>/)
  dist/           (built from 13-source; this is what ships)
```

`13-source` is TypeScript and holds `skill/` (SKILL.md, references/report.md), `scripts/` (kaal-tests.ts, lib/reporter.ts, lib/report.ts, lib/tracer.ts) and `unit-tests/` (Cases as `.test.ts`). The existing `kaal-tests.mjs` is converted during the move. `dist/` holds the compiled `.js`. Test Cases sit in the folder whose element they verify, with fixtures next to the Case they serve. Nothing eval-related goes in the deployed skill, to avoid contamination.

## What this Change contains

The three folders below describe kaal-tests cleanly as it is after the Change, with no change talk in them. This file, `gaps/` and `blocks/` say how to get there from main and what unlocks it.

- [10-intent](10-intent/intent.md)
- [11-requirements](11-requirements/requirements.md): REQ1 to REQ10 and NFR1 to NFR6, flat and architecture-agnostic, one file each with `id` and `guid` frontmatter
- [12-architecture](12-architecture/architecture.md): where the requirements are placed
- [gaps/](gaps/): current (main) against target, which kaal-tests owns. A gap is dumb: it declares only its `id`, `guid`, `targets`, the current state and the target. The target Cases for its targets carry the pass criterion.
- [blocks/](blocks/): what kaal-tests needs from others before it can succeed. Each block is dumb: it declares only its need (id, guid, the role it is needed from, need, why, the need stated precisely). Each block has `id` and `guid` frontmatter and one executable Case beside it (`B<n>-*.test.ts`) that checks exactly the need. The Case provides the evidence, as a Case does for any target. These Cases are change-only: they die with C1, and the owner of the need may adopt or replace them.

## Blocked-ness is derived

This Change is open while any block Case in [blocks/](blocks/) (B1 to B5) is not GREEN. No file states a status. kaal-tests stays within what it owns, so no DO work starts until the needs are met. It names no solution and no owner for them: the agents of the capabilities that own them place them. The PLAN is raised so the needs are visible. Which gaps wait on which block is not stated in a file: it follows from what a Case needs (for example G9's Case needs `dist`).

## Three kinds of testing

1. **Current testing is regression.** The Cases already on main must stay GREEN through the Change.
2. **Target testing** is the solution's Cases for the intended truth. They live in the solution (`test-cases/`, `13-source/unit-tests/`), verify only targets (intent, REQ, NFR, components), are RED until delivered, and become current testing once merged. They outlive the Change and never name a gap or a block.
3. **Change testing** tests the delta and dies with the Change. Every gap has its own change Case beside it in `gaps/` with `verifies: [gap guid]`. It is RED while any target Case for the gap's targets is RED, while a target has no Case, or while a removal check fails (only G9 has one: the flat shape is gone). Block Cases in `blocks/` are change Cases too. A gap is open exactly while its change Case is RED.

Each Case's pass criterion lives in the Case. Report and verdicts are never judged by wording. While the Change is open, target Cases are authored in the matching `test-cases/` of this Change's delta folders (same numbering) and move with them into the solution.

## Out of scope

Publishing to npmjs, rulesets, migration of other capabilities, Core-assigned ids, comparing reports, a whole-run timeout (needs Hosting).
