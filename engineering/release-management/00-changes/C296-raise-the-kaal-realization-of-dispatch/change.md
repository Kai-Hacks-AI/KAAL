# release/C296 PLAN: RAISE, the KAAL realization of Dispatch Work

## Reason
Owner/CPO (1 Dec, on controls/C294, PR #3633): Controls owns the generic Dispatch Work strategy; **Release owns the KAAL realization and raises its own PLAN for it**; Hosting provides the actor-neutral mechanics. The Dispatcher today carries its rules inside the actor: readiness from the PR title and body, no judged sequencing, no staleness (see `act-stage-controls-inventory.md` and architecture/C290's assessment). This PLAN says what KAAL's realization is. It builds nothing.

## What is the realization
Dispatch (controls/A231) acts on a **handover**: a preceding Work result and the subsequent Work, each an opaque id and a revision, with an authorization (a verdict bound to exactly that handover) and the record of what was already dispatched. KAAL's handover is from the preceding result, the **merged ACT of a collector** (its content at a revision), to the subsequent Work, its **PROMOTION** or its **SYNC**. Release owns three things around the generic act: which handovers exist (the flow), the **Controls** that judge each state, and the **composition** of their verdicts into one authorization. Dispatch itself, the actor and the mechanics stay with Controls, the app and Hosting.

## RAISE: five states along the handover
They are states a handover passes through, **not five conditions true at once**. Each is judged by Controls from the collector's content (the envelope, title and body, counts for nothing: Kai, 1 Dec) and reads one fact.

| State | Meaning | Judged from | Existing Control or Change that already judges it |
| --- | --- | --- | --- |
| **Ready** (to move) | the preceding result is finished: the collector's ACT is merged and the Cases are really green | collector content at its revision | hold Act (CTL24), demand Act (CTL29), verify Act (CTL31); release/C265 consumes their verdicts |
| **Accepted** (to move) | the consumer's policy lets it go now: the order the Owner set, one PROMOTION at a time, the one SYNC only for the PROMOTION that needs it, no Change carried by two open PROMOTIONs | queue and open-work facts | isolate Changes (CTL33); release/C266 (`judgeOnePromotionPerSource`); the seat (`seat.mjs`) as a Control; a "promotion needs SYNC" Control (backlog) |
| **Inserted** (into the target queue) | the subsequent Work exists in the target queue and nothing else carries it | the target's open work | the idempotency fact of Hosting's mechanic (observe whether the handover is already made) |
| **Stationary** (still at home) | the preceding result has not moved since it was judged: the collector tip evaluated is the tip read right before the write | the tip, read twice | "unmoved" today inside `raise.mjs`; becomes a Control |
| **Executed** (done or closed) | the handover was made, or the Work is closed; nothing is raised a second time | the record of dispatched handovers | the generic at-most-once of controls/A231 |

Reading of the CPO's words, for the Owner and CPO to confirm or correct: Ready and Accepted both say the handover may *move* (finished; allowed now), Inserted says it *arrived in the queue*, Stationary is the guard that nothing moved under the decision, Executed ends it and is what prevents a second raise.

## Verification and validation
Each concrete Control is derived from the delivery lifecycle (Plan, Do, Act, Promote), and the two kinds stay apart. **Verification** is deterministic: a Case or a judge over files and counts says PASS, FAIL or UNKNOWN (for example demand Act, verify Act, one-promotion-per-source). **Validation** is a judgement that the result is the right result, which a person or an Approver gives; the Dispatcher never decides it. RAISE composes only verification verdicts into the authorization; validation arrives as an approval the consumer's policy requires before Accepted. UNKNOWN never authorizes. Missing evidence is UNKNOWN.

## Composition (Release's, not Dispatch's)
The consumer's composition turns the verdicts of the Controls above into one authorization bound to the handover. `allPass` of Controls is a building block it may use; readiness, sequencing, priority, capacity and the Owner's order (one PROMOTION at a time in the Owner's order, collectors cut from main, SYNC second) are Release's policy and sit here, never in Dispatch.

## Staleness
A stale draft PROMOTION is **identified by a Judge** (a Control over the target queue) and **retired by an authorized, deterministic corrective action through Hosting**, not by a fourth AID strategy (controls/A231). This PLAN names the Control and the corrective action to be derived, and builds neither.

## What this PLAN fixes and what it leaves
- **Fixes:** the vocabulary (RAISE and its five states), the owner of each part (above), that the realization consumes verdicts and never reads title or body, and the order of work (below).
- **Leaves for the DOs:** the exact set of concrete Controls (the table is the start, not the list), the shape of the authorization input (controls/F272), the names of Hosting's three mechanics (read the revision of the preceding result and of the subsequent Work, observe whether the handover is made, make it available once; Hosting's Change), and the wiring (one workflow per context).

## Effect on release/C265, C266 and C291
- **C265** (decide from collector content) is the first step of Ready and Accepted for a PROMOTION: its `decideRaiseFromContent` consuming the demand Act and verify Act verdicts. It stays as planned; this PLAN says it is a piece of RAISE. Its DO stays held behind npmjs.
- **C266** (no Change in two open PROMOTIONs) is the Unclaimed part of Accepted, as a pure judge. Its PLAN (#3558) and DO are not changed; its DO stays held.
- **C291** already moved the Dispatcher's ownership record to Controls; nothing to redo.

## Order (each its own PR, behind npmjs)
1. This PLAN, aligned by review. 2. controls/C294's library DO (`decideDispatch`) and Hosting's mechanics, each by its owner. 3. Release DOs, one at a time: C265, C266, then the Controls derived from the table (Stationary, the seat, SYNC need, stale draft), then the composition and the wiring in place of the rules inside the current Dispatcher. 4. Demonstration on a real PROMOTION and SYNC. No DO is authorized now.

## Carried Cases (red, parked, ids by hand; on a clash the newer change renumbers)
Drafts only, written in the DO that builds the piece. Their texts are in `cases-draft.md`: T2200 (RAISE consumes verdicts of Controls and reads no PR title or body), T2201 (a state is judged from one fact; UNKNOWN in any state gives no raise), T2202 (a handover is raised at most once: Executed), T2203 (a moved tip is not raised: Stationary). All are red until their DOs.

## Not in this Change
No library, app, Hosting mechanic, Control, WIRE, workflow, flag, ruleset or permission. No move of `gather.mjs` or `raise.mjs`. No change of C265, C266, C267 or C291. No claim that today's rules are wrong where they work: they stay until the realization replaces them.

## Design: split and overlap
Split: none. Overlap: controls/C294 (generic strategy; Release's stage 4 in A232), hosting (mechanics, its own Change), release/C265, C266, C291, C267 (CTL20 retirement; unrelated to dispatch).
