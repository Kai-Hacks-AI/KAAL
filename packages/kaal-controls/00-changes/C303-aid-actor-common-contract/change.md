# C303 change

## Reason

The Owner (2 Dec, on #3679): Job and Job Report are a common AID Actor contract, not Inspector-specific. The Approver, the Inspector and the Dispatcher each receive a Job defining Work and parameters, consume atomic Control judgements, perform the authorized Job and return a Job Report with outcome and evidence. Idempotence applies to the identical Job and its parameters, not to the Work revision alone; incomplete Jobs may retry and changed parameters may justify another Job. Establish this once in AID's common contract and align the three strategy contracts and the consumer guidance. Work is the subject, the Job the assignment, the Job Report the result. Not DO or WIRE authorization.

Further refinement (Owner and CPO, same day): distinguish the Job Definition from the Job. The Act strategy is the reusable template (workflow and expected Control Set). The consumer composes a Job Definition from it, selecting concrete atomic Controls and defining their verdict composition and policy. A Job instantiates that definition with concrete Work and parameters. The Actor returns a Job Report with verdicts, actions, evidence and outcome. Composition belongs to the Job Definition, not invented by the Actor or duplicated in each Job. No fixed schema, DO or WIRE is authorized; the model is challenged through the SYNC self-adoption exercise (CTL7 to CTL9).

Kai's principle (SYNC controls exercise, same day): small, almost atomic Controls, reusable strategies and consumer-owned composition; actors hide no judgement logic. The contract states it (A239, F286 item 4) and leaves one question open.

## PLAN

1. I74 (the common contract in four layers and what each strategy still owns), F286 (the contract stated once, the idempotence, the reliable ledger and UNKNOWN, no hidden judgement, one consumer guide), F287 (the pure library functions), A239 (the contract, with its relations record and what a Job and a Report mean for each of the three Actors).
2. Cases: T2145 (A239 states the contract; GREEN with the PLAN), T2146 (`validJob` and `sameJob`, and the module performs nothing), T2147 (`validReport`, `reportsReliable` and `jobState`), T2148 (the consumer Agent guide `references/job.md`). T2146 to T2148 are RED now and listed in `planned-red.json`.
3. Proof before the PLAN: against this branch T2146 and T2147 fail by assertion ("job.mjs is absent") and T2148 ("references/job.md is absent"). Against a scratch `job.mjs` (not committed) T2145 to T2147 are GREEN, and each of 21 mutations is caught: an empty id accepted, parameters unchecked or ignored in the comparison, the revision or the id ignored, an invalid Job equal to itself, evidence or the acted-on revision unchecked, a mismatched incomplete report accepted, the outcome unchecked, entries of the ledger unchecked, a non-list ledger read as reliable, an unreliable ledger read as empty, `other-job`, `superseded`, `incomplete` or `complete` lost, another Work counted, an import added, and an input changed.

## Alignment of the three strategies (each its own small amendment, by its owning Change, after this PLAN is aligned)

- Inspect Work (C301, #3679): already stated on Jobs; it adds the reference to A239 and moves its Job Report to the common `job.mjs` shape (evidence and the acted-on revision).
- Approve Work (C299, merged): the Work and revision become the Job; a withdrawal is followed by a fresh Job whose parameters name the generation, which replaces the separate `withdrawals` count of F280. A PLAN amendment.
- Dispatch Work (C294, merged with its library): the handover becomes a Job, the preceding result a parameter. The merged `decideDispatch` would change, so that amendment needs its own authorization.

## Open for the Owner and CPO

1. Where an Actor module reads the ledger itself (`already-approved`, `already-dispatched`), is that reading a named, bundled Control inside the module (A239 allows this and says so), or does it move out into reusable Controls (my recommendation, so no actor hides judgement)? The answer decides whether the strategies shrink to a function of verdicts.
2. How a Job names its Job Definition: a field, an identity part of the Job, or parameters. This PLAN fixes no schema, and the library's Job identity (Work id, revision, parameters) is the minimum until it is settled.
3. Whether `jobState` stays in the library as a convenience or is itself offered as the "existing Job Report" detective Control.

## Not here

No strategy is changed, no library is built, no app, Hosting mechanic, Control, WIRE, flag, ruleset, permission or promotion.
