# C303 change

## Reason

The Owner (2 Dec, on #3679 and #3684): Job and Job Report are a common AID Actor model, established once. Refined in two steps: the Act strategy is the reusable template, the consumer composes a definition, a Job instantiates it, the Actor returns a report; and then, with the agreed layout, five terms. Each Actor capability provides its set of reusable **Job Templates** (workflow and expected Control Set); the consumer specializes a Template into a reusable **Job Definition** (concrete Controls, verdict composition, policy); the consumer commissions a **Job Run** from a Definition with concrete Work, revision and parameters, and only a Run is assigned; the **Actor** (Human, Agent or Program) performs it and returns a **Job Report** (verdicts, actions, evidence, outcome). Composition belongs to the Job Definition. Controls owns the AID and common model and the reusable capabilities; the Actor provides Templates and Reports; the consumer owns Definitions and commissions Runs; Hosting supplies the mechanics. Definition and Execution are concerns, not ownership boundaries. The model is an integral part of AID (A105), close to the three Act strategies, not an independent framework, with a maintained CVI SVG diagram. No schema, DO or WIRE is authorized, and the model is challenged through the SYNC self-adoption exercise.

Owner answers carried here: Q1, judgement about the ledger belongs in independently reusable Controls, not hidden in the Actor (so the library judges no ledger and `jobState` is dropped); atomicity is a design principle, not an enforced invariant; Q2, a Run's unique identity is distinct from equivalence for idempotence, and equivalence includes the Job Definition's identity and revision as well as the Work's identity and revision and the parameters; Q3 (resolved conceptually, 2 Dec): the judgement of whether an equivalent Job Run has already completed is an independently reusable detective Control usable across Approver, Inspector and Dispatcher, with UNKNOWN for unreliable evidence; a state-reading helper (`jobState` or otherwise) may support it, its implementation and placement are the CTO's decisions, and raw state is not confused with a Control verdict. Kai's guardrail: do not overengineer; a clean structure, a clear Skill, helping documentation and scripts, proven by self-adoption.

## PLAN

1. I74 (the common model under AID and what each strategy still owns), F286 (the model, the diagram, composition in the Definition, equivalence, the reliable ledger and UNKNOWN, one consumer guide), F287 (four small pure functions), A239 (the model with its relations record, the diagram `job-model.svg` and its generator `job-model.mjs`, and what each of the three strategies specializes).
2. Cases: T2145 (A239 states the model and the reusable detective Control; its SVG shows the two columns, two groups and five relations; GREEN with the PLAN), T2146 (`validRun` and `equivalent`, and the module performs nothing and judges no ledger), T2147 (`validReport` and `reportsReliable`), T2148 (the consumer Agent guide `references/job.md`). T2146 to T2148 are RED now and listed in `planned-red.json`.
3. Proof before the PLAN: against this branch T2146 and T2147 fail by assertion ("job.mjs is absent") and T2148 ("references/job.md is absent"). Against a scratch `job.mjs` (not committed) T2145 to T2147 are GREEN, and each of 20 mutations is caught: an empty id accepted, the Run identity, the Definition or the parameters unchecked, each part of the equivalence (Definition id, Definition revision, Work id, Work revision, parameters) ignored, identity compared instead of equivalence, invalid Runs equivalent, evidence or the acted-on revision unchecked, the outcome unchecked, a mismatched incomplete report accepted, entries of the ledger unchecked, a non-list ledger read as reliable, an import added, a ledger judgement added and an input changed.
4. The diagram was rendered from the CVI tokens (khai-cvi 0.1.0) and looked at: two columns of equal boxes, half a box of gap, the EXECUTION group (Actor in the focal colour, Job Run, Job Report) and the DEFINITION group (Job Template, Job Definition), straight centred connectors, context labels above the names. The generator reads the tokens from the package directory and copies none; a CVI judge and the devDependency come later, behind Controls on npmjs (see the CVI tooling assessment).

## Alignment of the three strategies (each its own small amendment, by its owning Change, after this PLAN is aligned)

- Inspect Work (C301, #3679): states its strategy on Jobs, with the Job Definition model; it moves to the Template, Definition, Run and Report vocabulary and the `job.mjs` shapes.
- Approve Work (C299, merged): its Work and revision become the Run; a withdrawal is followed by a fresh Run whose parameters name the generation, which replaces the separate `withdrawals` count of F280; the ledger rules (`already-approved`) become a reusable Control's verdict.
- Dispatch Work (C294, merged with its library): the handover becomes a Run with the preceding result as a parameter; the ledger rule moves out. The merged `decideDispatch` would change, so that amendment needs its own authorization.

## Open for the Owner and CPO

None. Resolved (2 Dec): a Job Run explicitly references the Job Definition identity and immutable revision, separately from its own unique Run identity, which keeps historical traceability and equivalence for idempotence as Definitions evolve. The concrete representation is a CTO decision; the library takes identity and revision as the minimum and fixes no schema.

## Amendment (CPO deeper review, 2 Dec, #3711): library placement

The Job library lives in `skills/kaal-controls/scripts/lib/job.mjs`, with the other reusable libraries, so the Actor libraries (decideApprove and the others) sit beside it. Only the path moves (F287, A239, T2146, T2147); no behaviour changes. The DO (#3706) follows this amendment.

## DO

The shared `skills/kaal-controls/scripts/lib/job.mjs` (`validRun`, `equivalent`, `validReport`, `reportsReliable`) and the guide `references/job.md`, reached from `references/adapter.md`; `planned-red.json` emptied. T2146 to T2148 are green. No ledger judgement, Control, app, Hosting mechanic, flag, WIRE or ruleset is added; the reusable "equivalent Run completed" Control and its state helper stay a CTO decision.

## Not here

No strategy is changed, no app, Hosting mechanic, Control, WIRE, flag, ruleset, permission or promotion; no diagram judge or devDependency.
