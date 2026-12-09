---
id: REQ15
guid: 9a1e2524-a649-496a-a751-2720f6926745
---

The Skill follows the LASER layout without exception. Its `evals/` folder holds only the agentskills.io evals: `evals.json` and its `files/`. The definition of the external eval (REQ10: arms, comparison, conformance checks, scope rules, findings only) ships in the Skill as `references/external-eval.json`, with its content unchanged, so every statement REQ10 and REQ11 make about the definition still holds. The run spec (REQ11) names the definition at that path. Execution results ship nowhere in the Skill; they stay in the repository's `20-learnings`. Nothing of the evaluation capability is lost: the definition still ships, is still found by the external agent, and still drives the same arms and checks.

**Verified by:** the built Skill (`test-cases/REQ15-evals_layout.test.ts`).
