---
owner: guard
---
# Guard strategy

## Promise

Guard runs the checks a repository declares, where it declares them, and gives the same answer in the pre-push hook, in CI and to an agent.

## Strategies

One engine answers at every step of the delivery flow, from the same declarations, with the same whole answer: allowed, held or cannot judge, with its route, its reason and what to do.

- Development: an agent asks `ask` ("may I do this, and by which route?"), and the pre-push hook gives the same answer.
- Integration: CI on a collector pull request answers loudly and says what to do.
- Promotion: the pull request into main, the merge queue and the declaration verify answer from the same declarations.
- Publishing: the pre-publish check answers the same before anything leaves.
- Operations: the audit, a scheduled full walk that reports drift and holds loudly, assurance that never authorizes a promotion.

Owners subscribe to being guarded by declaring it in a `guard.json`, and the wiring at each step, cron for the audit included, belongs to whoever runs that step. Declarations stack from the target folder up to the root, a nested one never bypasses a parent, and the strictest answer wins. A missing declaration, judge, record or fact is cannot judge. Guard answers from the declarations and local facts, and a question such as "what do you guard" needs no network. It serves a repository with declared checks, and the agents and people working in it. It is portable and carries its own interfaces with Controls and Testing, each verified by Cases.

## Never

- It never judges a check: Controls judges, and Testing proves.
- It never holds an allowance: records stay beside their owners and are only referenced.
- It never acts: it answers, and the caller decides whether to act.
- It never consults GitHub for a fact the repository holds.
- It never names a consumer, and it never requires Core.
