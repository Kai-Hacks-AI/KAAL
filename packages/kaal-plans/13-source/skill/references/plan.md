---
name: plan
description: What a plan states, so an agent can write gaps and prerequisites that the planning checks accept
declares: [planning-content]
gap: [targets]
block: [Need, From]
---

# Planning content

A plan says what is wanted and what stands in the way, and nothing about how the work is done or who does it. Two kinds of element carry that.

**Gap.** The difference between the current state and a target. Its frontmatter has `id`, `guid` and `targets: [guid, ...]`, the requirements it moves towards. Its body says what is **Current:** and what is **Target:**. It holds no status and no pointer to evidence. It has one change Case of its own, which verifies the gap by guid and lives in the Change.

**Prerequisite (block).** A need on a role outside the plan. Its frontmatter has `id` and `guid` only. Its body states **Need:** and **From:**, the role the need is placed on. It names no solution, owner, status or evidence, and it knows nothing about Cases: no `Met when`, no list of Cases.

One relationship carries all verification: a Case verifies a target guid by `verifies`, a block included. Which Cases verify a block is found by reverse lookup on its guid. The Runner executes the Cases and the Observer reports; the block stays unresolved while the evidence is RED, UNKNOWN or absent.

A Case points at several targets only in one context, why (intent), what (requirements), where (architecture) or change (a gap or a block), and only in its own package. A requirement Case sits beside every requirement it verifies, with its fixtures. A requirement Case tests the What through the public interface only, never the internals, so it stays stable when the architecture changes: for kaal-plans the public interface is this reference and the `kaal-plans` command. A change Case tests the delta itself and does not execute another Case.

**Plan inside a Change folder.** Where a Change folder holds `change.md` (the Change itself, CHANGES' format: `id`, `guid`, an optional release pointer), `plan.md` is the plan. It carries an `id` and `guid` of its own (for example PLN1 inside CHG1), never the Change's, and holds no Change identity, release pointer or status. A legacy Change folder without `change.md` keeps its identity in `plan.md` until it is next touched.

A plan with no gaps and no blocks has nothing to judge, so its readiness verdict is UNKNOWN, never ready.
