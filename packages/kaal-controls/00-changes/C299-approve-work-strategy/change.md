# C299 change

## Reason

The Owner and CPO (2 Dec, workstream 2) asked for the Approve Work PLAN after Dispatch, with the same workflow and expected Control Set contract (controls/A231): each Actor has a reusable workflow and expects the consumer to provide the concrete Controls that guard it; Controls owns the strategy, the workflow and the expected Control Set; the consumer owns judgements, policy and wiring; Hosting the mechanics. The Approver spans the whole candidate workflow (Shaped, Compliant, Entitled, Bound, Standing), not a free-floating act; each Control guards one risk; the Actor stitches actions and evidence without taking over judgement or executing; a candidate, challenged by KAAL's self-adoption, never required to PASS all at once. The PLAN must give the expected Controls and their sequence, the specific risk each guards, the actions and evidence connecting them, and actionable guidance for a consumer Agent (the guide comes with the DO, held now by a red Case).

Real use cases (A236): KAAL's SYNC approval at the head Review judged (release/C226, C231), the Owner's or CPO's approval of an exact head, and a document-version approval.

## CPO hold (2 Dec, #3667) and the answer

Retry is not re-approval. A retry of the same Run makes no second effect because the reusable Control that an equivalent Run has already completed refuses it, but a withdrawn approval stays as history and does not block: a fresh, explicitly authorized approval of the same revision is a Run of a new generation (a Run parameter), so a consumer needs no artificial revision change (F280 item 2, Case T2128). Entitlement is distinct from independence: the Control is Entitled, with the risk consent by someone not entitled; independence from the author is one way a consumer may define entitlement, a consumer policy and not an invariant of Approve (A235, Case T2133). The recorded-once key follows the same identity: Work, revision and generation (the withdrawals the authorization accounts for), so a retry of the same authorization is idempotent while a fresh authorization after a withdrawal makes a new effect (A235, Hosting contract; Case T2133). Withdrawal and the Control rename also apply to the history of Inspect, which is a separate PLAN.

## Amendment: the common AID model (Owner and CPO, 2 Dec; the Approve alignment under this Change)

Approve is aligned with the common contract of controls/A239 (C303, merged in its collector). Actor Strategy → Job Definition → Job Run → Actor → Job Report; the Run references its Job Definition's identity and immutable revision, separately from its own identity; equivalence is Job Definition, Work, revision and parameters, so different Job Definitions are different Runs; the Actor judges no ledger, so `approvalStatus` and the record of approvals leave the library, and whether an equivalent Run has already completed is the reusable detective Control. The generation after a withdrawal is a Run parameter. Terminology is Actor Strategy throughout. Amended after the CPO's deeper review of #3711: the library is `skills/kaal-controls/scripts/lib/approve.mjs`, beside the Job library `scripts/lib/job.mjs` (C303 amendment #3717); freshness after a withdrawal is established by consumer Controls (a legitimate generation, an authorization predating a withdrawal refused); the detective completed-Run judgement is distinguished from the preventive enforcement of no duplicate effect (recording once under the idempotency key); and each safeguard the Actor held has a named home (A235, T2133). The DO follows the DO of C303 (#3706), whose `job.mjs` it consumes. No DO or WIRE is authorized.

## PLAN

1. I72 (the strategy and what it is not), F280 (the decision from an authorization only, over a Job Run and its Job Definition reference; equivalence includes the Job Definition; FAIL, UNKNOWN, malformed, stale and unrelated never authorize), F281 (an act without authority, platform- and policy-free, with no ledger judgement), F282 (the workflow stated as a candidate, and the consumer Agent guide), A235 (the strategy with its relations record) and A236 (real use cases, portability, challenge, lessons from Dispatch, stages).
2. Cases: T2127 (decision table over the authorization and the Run), T2128 (determinism, no input change, several Runs on one revision each authorized only by its own authorization, a new generation among them), T2129 (different Job Definitions are different Runs; the Run's own identity is not part of equivalence), T2130 (the decision performs nothing and imports only `./job.mjs`), T2131 (opaque ids, no performer, no consumer policy read, records ignored), T2132 (the Actor judges no ledger: records change nothing and the library exports only `decideApprove`), T2133 (A235 states the strategy and the candidate workflow; GREEN with the PLAN), T2134 (the consumer Agent guide `references/approve.md`). T2127 to T2132 and T2134 are RED now and listed in `planned-red.json`.
3. Proof before the PLAN: against this branch T2127 to T2132 fail by assertion ("approve.mjs is absent") and T2134 ("references/approve.md is absent"). Against scratch `approve.mjs` and `job.mjs` (not committed) T2127 to T2133 are GREEN, and each of 17 mutations is caught (a Run or authorization not validated, the Job Definition id or revision or the parameters ignored, stale and refused causes confused, a non-PASS verdict authorizing, an extra answer key, an import added, an `approvalStatus` export, a record read, the Run's own identity taken into equivalence, and a malformed authorization Run accepted).

## DO

Not authorized. It would add `skills/kaal-controls/scripts/lib/approve.mjs` (`decideApprove`, consuming `job.mjs` of C303, so after C303's DO) and `references/approve.md`, reached from `references/adapter.md`, with the assisting scripts that consume the library, and empty `planned-red.json`.

## Open for the Owner and CPO (A236)

1. Where consent is itself a judgement, is a validation member needed, or is the consenter's act the authorization Approve receives (A235 takes the second reading, verification and validation kept apart in the Controls)?
2. Is Standing a Control of its own or part of Bound (A235 keeps it separate: a different risk)?
3. Revision immutability belongs to Shaped (a content hash or commit, never a movable name; otherwise UNKNOWN).
4. A superseded approval is judged by a Judge and retired by a corrective action through Hosting, with no fourth strategy.

## Not here

No library, app, Hosting mechanic, Control, WIRE, flag, ruleset, permission or promotion. Inspect Work follows separately.
