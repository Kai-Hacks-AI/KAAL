# C299 change

## Reason

The Owner and CPO (2 Dec, workstream 2) asked for the Approve Work PLAN after Dispatch, with the same workflow and expected Control Set contract (controls/A231): each Actor has a reusable workflow and expects the consumer to provide the concrete Controls that guard it; Controls owns the strategy, the workflow and the expected Control Set; the consumer owns judgements, policy and wiring; Hosting the mechanics. The Approver spans the whole candidate workflow (Shaped, Compliant, Entitled, Bound, Standing), not a free-floating act; each Control guards one risk; the Actor stitches actions and evidence without taking over judgement or executing; a candidate, challenged by KAAL's self-adoption, never required to PASS all at once. The PLAN must give the expected Controls and their sequence, the specific risk each guards, the actions and evidence connecting them, and actionable guidance for a consumer Agent (the guide comes with the DO, held now by a red Case).

Real use cases (A236): KAAL's SYNC approval at the head Review judged (release/C226, C231), the Owner's or CPO's approval of an exact head, and a document-version approval.

## CPO hold (2 Dec, #3667) and the answer

Retry is not re-approval. A retry of the same approval makes no second effect (a standing approval blocks), but a withdrawn approval stays as history and does not block: a fresh, explicitly authorized approval of the same revision may follow, so a consumer needs no artificial revision change. Freshness is deterministic: the authorization names the number of withdrawals of this Work and revision it accounts for, and one that predates a withdrawal is stale (F280 item 2, Case T2128). Entitlement is distinct from independence: the Control is Entitled, with the risk consent by someone not entitled; independence from the author is one way a consumer may define entitlement, a consumer policy and not an invariant of Approve (A235, Case T2133). The recorded-once key follows the same identity: Work, revision and generation (the withdrawals the authorization accounts for), so a retry of the same authorization is idempotent while a fresh authorization after a withdrawal makes a new effect (A235, Hosting contract; Case T2133). Withdrawal and the Control rename also apply to the history of Inspect, which is a separate PLAN.

## PLAN

1. I72 (the strategy and what it is not), F280 (the decision from an authorization only, a record that must be reliable, one standing approval per Work and revision, one effect per lifecycle identity of Work, revision and generation), F281 (an act without authority, platform- and policy-free, and `approvalStatus`), F282 (the workflow stated as a candidate, and the consumer Agent guide), A235 (the strategy with its relations record) and A236 (real use cases, portability, challenge, lessons from Dispatch, stages).
2. Cases: T2127 (decision table over the authorization and Work, malformed and stale cases), T2128 (determinism, no input change, a standing approval blocks a retry, a withdrawn one does not and a fresh authorization that accounts for the withdrawals may approve again), T2129 (an unreliable record is UNKNOWN, never empty), T2130 (the decision performs nothing), T2131 (opaque ids of three vocabularies, no performer, no consumer policy read), T2132 (`approvalStatus`), T2133 (A235 states the strategy and the candidate workflow; GREEN with the PLAN), T2134 (the consumer Agent guide `references/approve.md`). T2127 to T2132 and T2134 are RED now and listed in `planned-red.json`.
3. Proof before the PLAN: against this branch T2127 to T2132 fail by assertion ("approve.mjs is absent") and T2134 ("references/approve.md is absent"). Against a scratch `approve.mjs` (not committed) T2127 to T2133 are GREEN, and each of these mutations is caught: stale read as unknown, FAIL ignored, a non-PASS verdict accepted, the unrelated-authorization check removed, the revision ignored, a standing approval not blocking, a withdrawn approval blocking, the freshness rule removed or counting withdrawals of another Work, entries of the record unchecked, a non-list record read as empty, another Work blocking, an extra key in the answer, an import added, policy read inside the decision, `superseded` lost, `withdrawn` read as standing, an unreliable record read as empty in `approvalStatus`.

## DO

Not authorized. It would add `skills/kaal-controls/scripts/approve.mjs` (`decideApprove`, `approvalStatus`) and `references/approve.md`, reached from `references/adapter.md`, and empty `planned-red.json`.

## Open for the Owner and CPO (A236)

1. Where consent is itself a judgement, is a validation member needed, or is the consenter's act the authorization Approve receives (A235 takes the second reading, verification and validation kept apart in the Controls)?
2. Is Standing a Control of its own or part of Bound (A235 keeps it separate: a different risk)?
3. Revision immutability belongs to Shaped (a content hash or commit, never a movable name; otherwise UNKNOWN).
4. A superseded approval is judged by a Judge and retired by a corrective action through Hosting, with no fourth strategy.

## Not here

No library, app, Hosting mechanic, Control, WIRE, flag, ruleset, permission or promotion. Inspect Work follows separately.
