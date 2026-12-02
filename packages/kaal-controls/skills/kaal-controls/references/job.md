# The common Job model of the AID Actors

Dispatch, Approve and Inspect share one model, so a consumer learns it once. Chain: Actor Strategy, Job Definition, Job Run, Actor, Job Report.

- **Job Template.** What an Actor Strategy offers: its workflow and its expected Control Set. Controls owns it. It is reusable and holds no consumer policy.
- **Job Definition.** The consumer's composition from a Job Template: the concrete atomic Controls, how their verdicts combine, and the policy. Composition belongs to the Job Definition: the Actor does not invent it and no Run repeats it. The consumer owns it.
- **Job Run.** One commissioned instance of a Job Definition with concrete Work, its revision and parameters. Only a Run is assigned. A Run has its own unique identity and references its Job Definition by identity and immutable revision, separately from that identity.
- **Actor.** Whoever performs the Run once Controls have given the go: a Human, an Agent or a Program. The Actor adds no judgement: it stitches the action and the evidence, it does not judge the verdicts or the ledger.
- **Job Report.** What the Actor returns: verdicts, actions, evidence and the outcome, bound to the revision actually acted on, otherwise UNKNOWN.

## Equivalence and idempotence

Two Runs are equivalent when the Job Definition identity and revision, the Work identity and revision and the parameters agree. The Run's own identity is not part of equivalence, so a retry is a new Run that is equivalent to the first. Different Job Definitions are different Runs even when the Work, revision and parameters coincide. A complete equivalent Run is not repeated; an incomplete one may retry.

## What judges the ledger

Whether an equivalent Run has already completed is judged by an independently reusable Control, not by the Actor: PASS when none has, FAIL when one has, UNKNOWN when the evidence is unreliable. The consumer composes that Control into the authorization the Actor receives. `scripts/lib/job.mjs` holds only the pure helpers `validRun`, `equivalent`, `validReport` and `reportsReliable`; the Control and any state helper are not in it. A record whose entries are not all valid Reports is unreliable: it is UNKNOWN, never read as an empty one. Not yet reported is not UNKNOWN. UNKNOWN never authorizes.

The detective judgement that an equivalent Run has completed is separate from the preventive enforcement of no duplicate effect, which is recording the Job Report once under the idempotency key through Hosting; neither replaces the other. An incomplete Run may retry, while a completed equivalent Run is not repeated unnecessarily. Ledger facts (what was recorded) stay apart from judgement (what they mean).

Atomicity of Controls is a design principle: one fact or verdict each, combined in the Job Definition. It is not an enforced invariant, and no schema is fixed: the fields are the minimum that identity needs.

## Checklist for the Agent

1. Name the Actor Strategy and take its Job Template.
2. Write the Job Definition: the atomic Controls, how their verdicts combine, the policy. Give it an identity and a revision.
3. Commission Runs with Work, revision and parameters, each referencing the Job Definition's identity and revision.
4. Compose the reusable Control that no equivalent Run has completed, so a complete equivalent Run is not repeated.
5. Let the Actor perform the Run and return the Job Report, bound to the revision it acted on.
6. Treat an unreliable record or a mismatched revision as UNKNOWN, never as empty, and never authorize on it.
