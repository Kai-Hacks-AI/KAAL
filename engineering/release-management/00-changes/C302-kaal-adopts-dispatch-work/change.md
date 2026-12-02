# release/C302 PLAN: KAAL adopts Dispatch Work (self-adoption, Release's part)

## Reason
Owner and CPO (2 Dec, "Controls development and self-adoption", workstream 1): prioritize meaningful KAAL adoption of Dispatch Work, based on the consumer use case release/C296 (#3639, approved). Controls owns the strategy, its workflow and the expected Control Set (controls/A231, A232: RAISE is a **candidate**, challenged by adopting it); **Release owns the concrete Controls, the consumer policy, the composition and the wiring**; Hosting provides actor-neutral mechanics. Adoption has to **challenge RAISE** and keep **source availability apart from revision immutability**, especially for the downward SYNC. This PLAN says what KAAL's adoption is, in what order, what each concrete Control guards, and what Release needs from Controls and Hosting. It authorizes planning only.

## What "meaningful adoption" means here
A real PROMOTION and a real SYNC go through the Control Set, and the Dispatcher acts **only on an authorization bound to the handover**: it reads no PR title and no PR body for readiness (today `decide.mjs` and `final-step.mjs` read `ACT:` titles and the chapters of the body), it raises at most once per handover (a declined draft is not raised again by a retry), and every refusal names its cause. The exit is the demonstration (stage R7), not the existence of the Controls.

## The two handovers, and what is different about them
| | Handover | Source | Subsequent Work | What can move while it is open |
| --- | --- | --- | --- | --- |
| **P** | collector to PROMOTION (also hotfix and wire branches) | the collector at the revision of its merged ACT | the PROMOTION into main | the collector can be pushed to; main moves |
| **S** | main down to a collector (SYNC) | **main itself**, the PR is sourced directly from main | the SYNC into the collector | **main moves**: the head of the SYNC follows it |

For **S** the source is never absent, so *availability* is trivially true; what changes is the **revision**. Therefore for S an idempotency key that includes the source revision would raise a new SYNC every time main moves, and a verdict bound to the first revision is stale for the one now integrated. The adoption handles this by keeping two things apart: **availability** (is the source there) and **revision binding** (the verification and the authorization cover the revision that is actually integrated).

## KAAL's concrete Control Set, derived (candidate, each its own PLAN/DO later)
Each row is a Control Release will derive, the risk it guards, what it observes, its kind (verification: deterministic; validation: a judgement) and where today's evidence or code already is. Nothing here is a contract of Dispatch; it is Release's consumer use of the candidate RAISE set.

| RAISE member | KAAL Control (name provisional) | Guards against | Observes | Kind | Today |
| --- | --- | --- | --- | --- | --- |
| **Ready** | **R-1** the collector's work is finished: ACT merged, Cases really green, each carried Change reflected by exactly one retro | moving incomplete Work | collector content at a revision (never title or body) | verification | hold Act CTL24, demand Act CTL29, verify Act CTL31 exist; release/C265 consumes them |
| **Ready** (S) | **R-2** the collector needs a SYNC: main holds commits it lacks | a SYNC that is not needed, or raised for an unfinished Change (#3625) | the two tips (ancestry) and the collector's state from R-1 | verification | "promotion needs SYNC" control: backlog (memory `promotion-needs-sync-control`) |
| **Accept** | **A-1** the Owner's authorization of this item, given in the operational order of the queue: it is next | unauthorized or out-of-order movement | two separate things: the Owner's authorization (a person's go) and the **operational queue state** (what is next), observed through Hosting | **validation** (a person) for the authorization; **verification** that the item is next in the observable queue | decided in chat; the order has no observable form |
| **Accept** | **A-2** no Change carried by two open PROMOTIONs; one open PROMOTION per collector | duplicate or competing handovers | the open PROMOTIONs and their carried Changes | verification | isolate Changes CTL33; release/C266 `judgeOnePromotionPerSource` |
| **Accept** | **A-3** the seat: one PROMOTION open at a time, capacity by policy | overloading the target queue | open items into main | verification (policy) | `seat.mjs` `oneAtATime` |
| **Insert** | **I-1** the PROMOTION or SYNC is queued once, under the handover as key | a lost or duplicate handover | the target queue; the dispatch marker of the handover | verification | the `<!-- kaal-dispatch -->` marker in `raise.mjs`; no judged control |
| **Stationary** | **S-1** the source is present and, for P, unmoved since it was judged | premature source removal; raising from a moved collector | source availability; for P the tip judged equals the tip read before the write | verification | "unmoved" inside `raise.mjs` |
| **Stationary** (S) | **S-2** the **revision integrated** is the revision judged | a verdict for an earlier revision of main carried by a SYNC that now holds a later one | the head of the SYNC at the time of integration against the revision of each verdict | verification | already true for the Inspector's signed check at exactly this head (release/C173): any push to main changes the head, so the verdict is stale |
| **Executed** | **E-1** the handover is done or closed, and **which** | re-raising, or never re-raising; closure read as never dispatched | the PR's final state: merged, or closed unsuccessfully (declined, withdrawn) | verification | none: a closed draft can be raised again |
| (cleanup) | **C-1** the source may be removed when Stationary and Executed are both true and no unintegrated Work remains | a stranded collector, or a premature delete | S-1 and E-1 | corrective action, separately authorized | collectors are deleted by hand by the Owner (`branches-to-delete.md`) |

**Not Controls of the set:** sequencing, priority, capacity and composition are Release's policy (A-1 to A-3 are Release's Controls under that policy, not members the strategy mandates).

## How the verdicts become one authorization (composition, Release's)
For P: `allPass` over R-1 and A-2 and A-3 for exactly this handover, **plus A-1 the Owner's go**; UNKNOWN in any of them gives no authorization. For S: R-2, A-3 and A-1, with S-2 enforced at integration. The composition is Release's consumer code, not Dispatch; `allPass` (controls/F272) is a building block it may use.

## What adoption will challenge in RAISE (to report to Controls, not to decide)
1. **Stationary is two things in KAAL.** Source availability (S-1) is a guard of cleanup and of raising from a moved collector; **revision binding (S-2) is a different guard** that belongs with Accept and the integration step, not with Stationary. For S the source is main: Stationary adds nothing, and the live risk is revision, not presence.
2. **Executed must tell merged from closed unsuccessfully** (E-1), or a declined PROMOTION is raised again, or never. A232 leaves this open; the lived evidence says it is needed.
3. **Ready needs an R-2 sibling for S** (does this collector need a SYNC at all), which RAISE as drawn has no place for.
4. **Accept is three separate things in KAAL**: the Owner's authorization (validation, a person), the operational queue and order (state, governed by Controls, observable and reviewable, **not** product content), and Release's product policy that governs the order (promotion first, SYNC second, one item worked). Today they are one chat. Reprioritizing the queue must not need a development lifecycle or a Change on main.
5. **Insert without a ledger of its own** (the marker in the PR body) is a form of reading the envelope; the ledger must be content the handover can be read from.

## Stages (one at a time, each its own PR, none authorized yet)
- **R1** release/C265 DO: R-1 from collector content (the PLAN is merged; the DO is a stage of this adoption, which comes before npmjs publication under the agreed gate of meaningful self-adoption; its authorization is pending). Note: it may be reshaped now that Controls' `decideDispatch` library has been delivered, so that it yields a verdict and not a second decision.
- **R2** release/C266 DO: A-2, a pure judge (PLAN #3558).
- **R3** PLAN for **A-1**: separate the Owner's authorization, the observable operational queue state and Release's policy governing it (open point 1). The queue is operational state read through Hosting, not a file changed through a Change.
- **R4** PLAN and DO for **E-1** and the ledger: a handover record read from content, tells merged from closed unsuccessfully.
- **R5** PLAN and DO for **R-2** (promotion needs SYNC) and **S-2**: revision binding for the downward SYNC checked against the Inspector's existing check at exactly this head.
- **R6** composition and the wiring: **one workflow per context** (final step merged into a collector, hotfix or wire branch gives a draft PROMOTION; a collector behind main gives a SYNC). Changing `dispatcher*.yml` is a **WIRE** and needs the Owner's own go, one at a time. The Dispatcher is replaced rule by rule, not at once; until a rule is replaced, today's stays.
- **R7** demonstration on a real PROMOTION and SYNC, and the challenge report to Controls (the five points above, with what was found).
- **C-1** (cleanup of delivered collectors) later, separately authorized, a corrective action through Hosting.

## What Release needs from Controls and Hosting
- **Controls:** the library `decideDispatch` and `allPass` and the consumer guide (controls/C294: its DO #3654 and ACT #3660 are merged in the collector `kaal/controls/dispatch`; its PROMOTION #3661 into main is open). Release uses them and does not build a second decision. The expected Control Set pattern stays Controls'.
- **Hosting (flag for its own Change; Release does not build mechanics):** (1) read the current revision of the preceding result and of the subsequent Work; (2) observe whether the handover is already made, by the handover key; (3) make the subsequent Work available once; (4) observe completion or **unsuccessful closure** at the target; (5) read the open and closed history of the target queue as the **ledger** (today `gather.mjs`, which is pure GitHub reading and belongs in Hosting); (6) for the downward SYNC: observe the head revision at integration time. Where a mechanic cannot be read, UNKNOWN.

## Open points (for the Owner and CPO; this PLAN recommends)
1. **Form of A-1: authorization, queue, policy.** Owner/CPO alignment (comment on this PR): the promotion queue is **operational state governed by Controls**, not product content governed by Changes. Recommend three separate parts: (a) the **Owner's authorization**, a person's go, the validation; (b) the **operational queue and order**, observable and reviewable state that Hosting makes readable and Controls judge (is this item next, is the seat free), reprioritized by the Owner **without** a Change on main or a development lifecycle; (c) **Release's product policy** that governs the order (promotion first, SYNC second, one item worked, collectors cut from main), which is product content and changes only by a Change. Where the queue state lives and how the Owner changes it is for the Owner, Controls and Hosting to settle in the R3 PLAN; this PLAN fixes only the separation. Until then the Owner's chat order stands and the Dispatcher raises drafts only, as today.
2. **Is R-2 (promotion needs SYNC) part of this adoption's first slice or its second?** Recommend second: P first (it carries the lived evidence of C264 and #3625), S next.
3. **Do the retired-draft rule and cleanup (E-1, C-1) wait for the Controls library DO?** Recommend E-1's PLAN now (its need is observed), its DO after the library.

## Order and constraints
Existing promotion sequencing is unchanged. No WIRE, workflow, flag, ruleset, permission or App change here. No change to release/C265, C266, C267, C291 or C296. The C265 and C266 DOs are stages R1 and R2 of this adoption (before npmjs publication, under the agreed gate of meaningful self-adoption); their authorization is pending and none is implied here. Self-adoption of the other strategies and the publication gate are Controls' and the Owner's.

## Not in this Change
No library, Control, workflow, mechanic or Case. Cases of each stage are written in that stage's PLAN. No claim that today's Dispatcher is wrong where it works; it stays until a rule is replaced.

## Design: split and overlap
Split: none. Overlap: controls/C294 and its library DO, hosting (mechanics, its own Change), release/C265, C266, C296, architecture/C290 (assessment, `gather.mjs`).


## Amendment 1 (CPO comment on this PR, 2 Dec)
- **A-1 and the queue.** The promotion queue is operational state governed by Controls, not product content governed by Changes; the rows, the challenge point 4, stage R3 and open point 1 now separate the Owner's authorization, the operational queue state and Release's product policy. The earlier recommendation of a ranked queue on main changed only by a Change is withdrawn.
- **Stale references reconciled.** controls/C294's DO (#3654) and ACT (#3660) are merged in its collector, its PROMOTION #3661 is open; the C265 and C266 DOs are stages of this adoption before npmjs publication, not "held behind npmjs".
- No DO or WIRE authorization is implied.
