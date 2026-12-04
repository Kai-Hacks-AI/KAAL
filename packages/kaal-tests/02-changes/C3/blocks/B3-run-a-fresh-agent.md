---
id: B3
guid: 6680769a-d2b8-4637-ac08-515e072fa787
from: Runtime provider
---

# B3 - run a fresh agent

**Need:** A fresh agent session that starts from AGENTS.md alone (and the installed Skill in arm B) and leaves a report in the run record's shape.

**Why:** The arms are only comparable if the agent starts clean and its agent, model, runtime and Skill digest are recorded.

**The need, stated precisely:** A runner starts one session per arm with nothing but the consumer fixture, the same task and, in arm B, the installed Skill. It records the agent, model, runtime and a digest of the Skill, and it needs credentials the PR check can use.

A block only declares the need. It carries no status and no evidence: its Case (`B3-run-a-fresh-agent.test.ts`, `verifies` this guid) provides the evidence, and whether the need is open is derived from that Case's outcome. kaal-tests names no solution and no owner.
