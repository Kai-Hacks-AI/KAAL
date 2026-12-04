---
name: plan
description: What a plan states, so an agent can write gaps and prerequisites that the planning checks accept
declares: [planning-content]
gap: [targets]
block: [Need, From]
---

# Planning content

A plan says what is wanted and what stands in the way, and nothing about how the work is done or who does it. Two kinds of element carry that.

**Gap.** The difference between the current state and a target. Its frontmatter has `id`, `guid` and `targets: [guid, ...]`, the requirements it moves towards. Its body says what is **Current:** and what is **Target:**. It holds no status and no pointer to evidence: it is open while a target Case for one of its targets is RED, and while its own change Case is RED. Every gap has one change Case of its own, which verifies the gap by guid.

**Prerequisite (block).** A need on a role outside the plan. Its frontmatter has `id` and `guid` only. Its body states **Need:** and **From:**, the role the need is placed on. It names no solution, owner, status or evidence, and no `Met when`: a Case verifies the block by guid and is the evidence.

Where a Case lives decides what it verifies. A target Case lives in the solution, outlives the Change and verifies only targets. A change Case lives inside the Change, dies with it and verifies only a gap or a block.

A package with no gaps and no blocks has nothing to check, so a check of it is UNKNOWN, never GREEN. Missing evidence is UNKNOWN too.
