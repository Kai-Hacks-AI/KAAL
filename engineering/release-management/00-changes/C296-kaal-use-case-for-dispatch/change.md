# release/C296 PLAN: Release's KAAL use case for the Dispatch Control Set

## Reason
Owner and CPO (2 Dec, on controls/C294, PR #3633, merged): **Controls owns** the Actor strategy Dispatch Work, its reusable workflow and its **expected Control Set**; RAISE (Ready, Accept, Insert, Stationary, Executed) is the **candidate** Control Set of the Dispatcher, not approved, frozen, exhaustive or mandatory (controls/A232). The consumer supplies concrete Controls, policy and wiring; Hosting supplies actor-neutral mechanics; **Release supplies the first KAAL use case**. This PLAN is that input and nothing more. It does not define RAISE, own it or fix its members: that is controls/A231 and A232, and the earlier draft of this PLAN (which put the realization in Release) is withdrawn by this reshaping.

## What Release supplies (and only this)
1. **Three real handovers**, from the repository and the lived flow, to challenge the candidate set (stage 5 of A232, self-adoption):
   - **Collector to PROMOTION:** the preceding result is the collector's merged PLAN, DO and ACT at a revision; the subsequent Work is the PROMOTION into main. Observed today: Ready is read from the title (`ACT:`) and body chapters (`decide.mjs`), Accept is Kai's go, Insert is the PROMOTION queued, the collector stays until the merge, Executed is the merge into main.
   - **Main to SYNC** for the PROMOTION that needs it: the source is main, which never goes away, so Stationary adds nothing (A232 says the same).
   - **Hotfix branch to PROMOTION:** as the first.
2. **Which existing controls already judge each member**, so the consumer's concrete Control Set is derived and not invented: Ready is judged by hold Act (CTL24), demand Act (CTL29), verify Act (CTL31) and carried by release/C265 (decide from collector content); Accept is validation, the Owner's approval and the order he sets (queue order today: promotion first, SYNC second, one item worked); Insert and Executed need Hosting's mechanics (observe the open item, observe completion or unsuccessful closure) and the dispatch ledger of the handover; Stationary is the collector kept until Executed. Isolate Changes (CTL33) and release/C266 (`judgeOnePromotionPerSource`, no Change carried by two open PROMOTIONs) are consumer policy about the target queue, the part of Accept that is verification.
3. **KAAL's consumer policy**, kept as policy and never as Dispatch semantics: one PROMOTION at a time in the Owner's order; one SYNC at a time, only for the PROMOTION that needs it; collectors cut from main; UNKNOWN never authorizes; no admin bypass.
4. **The brittleness, as evidence for the challenge** (from `act-stage-controls-inventory.md`, the 1 Dec observations and architecture/C290's assessment): readiness from the PR envelope; nothing tells never-dispatched from closed-unsuccessfully, so a closed draft can be raised again; a SYNC was raised for an incomplete Change (#3625); "waiting for a turn" has no judged sequencing (C264 nearly deadlocked).
5. **Mechanics Release asks of Hosting**, to carry into Hosting's own Change: read the revision of the preceding result and of the subsequent Work; observe whether the handover is already made; make it available once under the handover as key; observe completion or unsuccessful closure at the target. Where one cannot be read, UNKNOWN.

## Open points Release raises for the challenge (answers are Controls')
- Does Stationary earn a place as a Control, or belong to the cleanup set? In the SYNC handover it is trivially true; in the collector handover it is what makes deleting the collector safe once Executed is true.
- A232 leaves open whether "closed unsuccessfully" needs an observation of its own. Release's evidence says yes: without it a declined PROMOTION is raised again, or never.
- Does KAAL need a Control that composes the verification members into the authorization (`allPass` as a building block) or is the Owner's approval enough for the first use? Release's view: the composition stays a consumer choice.

## Effect on release/C265, C266, C291
- **C265** (decide a PROMOTION from the content of the collector, consuming the demand Act and verify Act verdicts) is Release's first concrete piece of Ready for the PROMOTION use case. It stays as planned; its DO stays held behind npmjs.
- **C266** (`judgeOnePromotionPerSource`) is KAAL consumer policy over the target queue. Unchanged; DO held.
- **C291** (C73 no longer the Dispatcher's ownership record) is consistent with this and unchanged.

## What this PLAN does not do
It does not name the concrete Controls to build, state a contract for the Dispatcher, move any code, or authorize any DO. When Controls' library DO and Hosting's mechanics exist, a later Release PLAN derives the concrete Control Set for KAAL from the pattern, one piece at a time. No library, app, Hosting mechanic, Control, WIRE, workflow, flag, ruleset or permission is touched.

## Cases
None. The earlier draft Cases (T2200 to T2203) described a realization owned by Release and are withdrawn; the use case is evidence for Controls' challenge, and its Cases belong to the later Release PLAN that derives the concrete Controls.

## Design: split and overlap
Split: none. Overlap: controls/C294 (A231, A232: the definition, owned by Controls), hosting (mechanics, its own Change), release/C265, C266, C291.

## Amendment 1 (CPO approval of #3639): a downward SYNC follows main as it moves
Owner/CPO observation, recorded as consumer evidence for Controls and not as a redesign of RAISE: a **downward SYNC pull request sourced directly from main follows main as it moves**. Its source is a branch (main) whose revision changes while the handover is open. Therefore:
- **Stationary guards the availability of the source, not the immutability of its revision.** For the SYNC handover the source is present throughout, which is what A232 already says; what can change is the revision.
- **Verification and authorization must cover the actual revision integrated**, not the revision that was judged first. A PASS bound to an earlier revision of main is stale for the SYNC that now carries a later one; that is what binding the handover to the revisions of both sides (controls/A231) is for, and the Release use case should be checked against it.
- This is evidence for Controls' challenge of the candidate set (the open point on Stationary above), not a change to RAISE and not a claim of Release.
Documentation only: nothing else in this PLAN changes, and no library, mechanic, Control, WIRE, workflow, flag, ruleset or permission is touched.
