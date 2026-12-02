# C301 change

## Reason

The Owner and CPO (2 Dec, workstream 2) asked for the Inspect Work PLAN after Approve Work, with the same workflow and expected Control Set contract (controls/A231, controls/A235): each Actor has a reusable workflow and expects the consumer to provide the concrete Controls that guard it; Controls owns the strategy, the workflow and the expected Control Set; the consumer owns judgements, policy and wiring; Hosting the mechanics. The Inspector spans the whole candidate workflow (Scoped, Entitled, Observed, Recorded, Current), not a free-floating act; each Control guards one risk; the Actor stitches actions and evidence without taking over judgement, approving or changing the Work; a candidate, challenged by KAAL's self-adoption, never required to PASS all at once. The PLAN gives the expected Controls and their sequence, the risk each guards, the actions and evidence connecting them, and actionable guidance for a consumer Agent (the guide comes with the DO, held now by a red Case).

Inspect records evidence for a Judge; Approve records consent after a Judge. Real use cases (A238): a review of a PR head, Case evidence for a Change, and a document-version review.

The CPO's hold on the Approve PLAN (#3667, 2 Dec) is carried here: the second Control is Entitled, with independence from the author a consumer policy and not an invariant (A237, Case T2141). Re-approval after withdrawal has no counterpart: an incomplete inspection is already known and may be made again.

## Owner and CPO alignment on the four points (2 Dec, #3679) and the amendment

1. Inspect and Approve stay separate: Inspect establishes evidence, Approve grants consent. The Inspector may combine the findings of atomic detective Controls into its inspection result, without granting consent or hiding judgement logic (I73, A237, Case T2141).
2. Observed and Recorded remain distinct Controls, guarding distinct risks.
3. The Inspector receives Job Runs and returns Job Reports. Idempotence is per equivalent Run, not per Work revision: a completed equivalent Run need not repeat, an incomplete Run may retry, changed parameters or another Job Definition can require a new inspection, several legitimate Runs may inspect the same revision, and the consumer determines the inspection requirements (F283 item 2, Case T2136). The judgement that an equivalent Run has already completed is the reusable detective Control of controls/A239, not the Actor's (F284 item 3, T2140).
4. The immutable Work revision is a Run parameter; the report stays bound to the revision actually inspected, otherwise UNKNOWN (A237, T2141).

5. The Actor Strategy model (Owner and CPO, 2 Dec, #3679 and #3684): Actor Strategy → Job Definition → Job Run → Actor → Job Report. The Actor Strategy is the reusable template; the consumer composes a Job Definition from it (concrete atomic Controls, their verdict composition and policy); a Run instantiates it with Work and parameters and references the Job Definition's identity and immutable revision; the Inspector returns a Job Report with verdicts, actions, evidence and outcome. This is the common AID model, established once in controls/A239 (C303, merged) and applied here (I73, A237, T2141); no fixed schema, DO or WIRE is authorized, and the SYNC exercise challenges it.

## Amendment to the Owner and CPO review of 2 Dec (#3679)

1. Terminology: Actor Strategy (not Act Strategy) throughout, aligned with the common AID contract (I73, F285, A237, A238, T2141 and T2142 reject "Act strategy").
2. Identity: a Run's equivalence includes the Job Definition's identity and revision beside the Work, its revision and the parameters, so different Job Definitions are different Runs even when those coincide; authorization, idempotence and the Cases follow (F283 items 1 to 3, T2135 to T2137). The Run's own identity is not part of equivalence.
3. Reusable functionality: the decision consumes the shared Job functions (controls/F287, `job.mjs` of C303) and holds no ledger judgement (no `inspectionStatus`, no record of Job Reports as an input; F284 item 3, T2138 and T2140). The Skill guidance (`references/inspect.md`) and the assisting scripts consume the library. Inspect and Approve stay separate and the consumer keeps composition and policy.

Amended after the CPO's deeper review of #3679: the library is `skills/kaal-controls/scripts/lib/inspect.mjs`, beside the Job library `scripts/lib/job.mjs` (C303 amendment #3717); the detective completed-Run judgement is distinguished from the preventive enforcement of no duplicate effect (recording once under the idempotency key); an incomplete inspection may retry and a completed equivalent one is not repeated unnecessarily; each safeguard the Actor held has a named home (A237, T2141). Order: C301's DO also follows the DO of C303 (#3706), whose `job.mjs` it consumes.

The Guard (macOS) failure is a separate technical blocker, with no override and no DO authorization implied.

## PLAN

1. I73 (the strategy and what it is not), F283 (the decision from an authorization only, over a Job Run and its Job Definition reference; equivalence includes the Job Definition; FAIL, UNKNOWN, malformed, stale and unrelated never authorize), F284 (an act without authority, platform- and policy-free, with no ledger judgement), F285 (the workflow stated as a candidate, and the consumer Agent guide), A237 (the strategy with its relations record) and A238 (real use cases, portability, challenge, lessons from Dispatch and Approve, stages).
2. Cases: T2135 (decision table over the authorization and the Run), T2136 (determinism, no input change, several Runs on one revision each authorized only by its own authorization), T2137 (different Job Definitions are different Runs; the Run's own identity is not part of equivalence), T2138 (the decision performs nothing and imports only `./job.mjs`), T2139 (opaque ids, no performer, no consumer policy read, reports ignored), T2140 (the Actor judges no ledger: reports change nothing and the library exports only `decideInspect`), T2141 (A237 states the strategy and the candidate workflow; GREEN with the PLAN), T2142 (the consumer Agent guide `references/inspect.md`). T2135 to T2140 and T2142 are RED now and listed in `planned-red.json`.
3. Proof before the PLAN: against this branch T2135 to T2140 fail by assertion ("inspect.mjs is absent") and T2142 ("references/inspect.md is absent"). Against scratch `inspect.mjs` and `job.mjs` (not committed) T2135 to T2141 are GREEN, and each of 17 mutations is caught (a Run or authorization not validated, the Job Definition id or revision or the parameters ignored, stale and refused causes confused, a non-PASS verdict authorizing, an extra answer key, an import added, an `inspectionStatus` export, a record of reports read, the Run's own identity taken into equivalence, and a malformed authorization Run accepted).

## DO

Not authorized. It would add `skills/kaal-controls/scripts/lib/inspect.mjs` (`decideInspect`, consuming `job.mjs` of C303, so after C303's DO) and `references/inspect.md`, reached from `references/adapter.md`, with the assisting scripts that consume the library, and empty `planned-red.json`.

## Decided and still open

Decided by the Owner and CPO (above): the four points, with the model. Still the consumer's: how it states the Runs a Work needs (the inspection requirements). Still the CTO's: the representation of a Run's Job Definition reference, and where the reusable "equivalent Run completed" Control and its state helper live.

## Not here

No library, app, Hosting mechanic, Control, WIRE, flag, ruleset, permission or promotion.
