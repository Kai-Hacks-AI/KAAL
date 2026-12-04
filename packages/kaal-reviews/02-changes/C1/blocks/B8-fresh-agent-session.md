---
id: B8
guid: 83352652-bd7c-4b03-875c-9a48820feb94
from: Runtime
---

# B8 - fresh agent session

**Need:** A runtime that starts a fresh agent session from a given folder and environment, runs a task, and reports agent, model and runtime.

**Why:** Arms A and B need an agent; kaal-reviews prepares its folder and environment (REQ3) but does not own an agent runtime.

A block only declares the need. It carries no status and no evidence: its Case (`B8-fresh-agent-session.test.ts`, `verifies` this guid) provides the evidence, and whether the need is open is derived from that Case's outcome. kaal-reviews names no solution and no owner.
