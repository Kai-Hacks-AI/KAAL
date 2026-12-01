# C294 change

## Reason

Definition, aligned by the Owner and CPO on #3633 (1 Dec): Dispatch Work means releasing subsequent authorized Work for execution, an active handover in the Lean sense, from a preceding Work result to the start of the subsequent Work; not necessarily immediate execution. Judge authorizes, Dispatch performs the handover, the consumer defines the flow; a Human, an Agent or a Program may perform it or receive the Work. Q2 to Q4, same day: Dispatch receives authorization, and consumer policy owns readiness, sequencing, priority, capacity and composition (all-PASS is a building block, not an invariant of Dispatch); a Judge identifies stale Work and an authorized deterministic corrective action through Hosting retires it (no fourth AID strategy); Controls owns the reusable pattern of an expected Control Set per Actor strategy; RAISE (Ready, Accept, Insert, Stationary, Executed) is the candidate Control Set of Dispatch, not an approved, exhaustive or mandatory contract, with the five never required to PASS at the same time; Release supplies the first KAAL use case (superseding the earlier ownership guidance). Owner direction later that day: for all three AID actors the expected Controls are shown as a left-to-right flow with what the actor stitches between them (actions, handovers, evidence), not as a list of observations or an all-PASS gate; challenged against real use cases; Stationary stays in the candidate Dispatch set (cleanup may reuse its evidence); RAISE is not frozen; the pattern is carried into Approve Work and Inspect Work separately, one at a time. Owner/CPO on Q2: unsuccessful closure (declined or withdrawn) is distinguished from never-dispatched and successfully executed Work, so retries do not silently re-raise declined Work; covered in the flow exercise, with no additional Control prescribed and RAISE unchanged. The strategy therefore acts on a handover (preceding result and subsequent Work, each id and revision), not on one Work identity.

Kai (1 Dec): today's "promotion dispatch" and "sync dispatch" rules are brittle and not proper controls, partly for lack of a Dispatch strategy. The CPO (comment on #3600): work one Actor strategy at a time, Dispatch first, starting from KAAL's concrete need, abstracted into a GitHub-agnostic Dispatch Work strategy, aligned on meaning, authorization, guarantees and boundary before any implementation, with a judgement-only portability challenge. Controls leads; Release and Hosting contribute.

Evidence of the brittleness (A232): the current raise decision reads readiness from titles and body chapters, so ACTs whose body is not exactly `## Change` then `## Records` are skipped; stale drafts are left; SYNC #3625 was raised for an incomplete Change; C264's wait for "its turn" almost deadlocked.

## PLAN

1. I69 (the strategy and what it is not), F272 (the decision from an authorization only, plus the `allPass` building block), F273 (an act without authority, platform- and policy-free), A231 (the strategy stated on its own, with its relations record) and A232 (portability challenge, the expected Control Set RAISE challenged for necessity, sufficiency and portability, stages).
2. Cases: T2105 (decision table over the authorization and handover, malformed and stale cases, and the `allPass` table), T2106 (determinism, idempotence per handover, no input change, composition order), T2107 (the decision performs nothing), T2108 (opaque ids of three vocabularies, no performer named, no consumer policy read), T2109 (A231 states the strategy and what the consumer owns). T2105 to T2108 are RED now and listed in `planned-red.json`; T2109 is GREEN with the PLAN.
3. Proof before the PLAN: against this branch T2105 to T2108 fail by assertion ("dispatch.mjs is absent"). Against a scratch implementation of `decideDispatch` and `allPass` (not committed) all five are GREEN, and each of these mutations is caught: stale read as unknown, FAIL ignored, a handover record that ignores the preceding result, a missing-authorization check removed, an authorization that is not PASS accepted, nothing-required passing `allPass`, unsorted causes, an extra key in the answer, policy read inside the decision, a module import.

## DO

Not authorized by this PLAN. After alignment with the Owner and CPO: `skills/kaal-controls/scripts/dispatch.mjs` (`decideDispatch`, `allPass`), T2105 to T2108 leave `planned-red.json`. Hosting's actor-neutral mechanics (including the corrective action that retires stale work) and the KAAL use case with Release are separate Changes (A232).

## Decisions recorded (Owner and CPO, 1 Dec, #3633)

Q1 the definition above; Q2 authorization received, composition is the consumer's; Q3 stale work is judged and retired by a corrective action through Hosting, with no fourth AID strategy; Q4 (refined) Controls owns the pattern of an expected Control Set per Actor strategy and RAISE as its candidate for Dispatch; the consumer supplies policy, context and wiring; Release supplies the first KAAL use case; stale work is retired by a corrective action, and source cleanup, when Stationary and Executed are both true, is a separately authorized corrective action.

## Not here

No library, app, Hosting mechanic, Control, WIRE, flag, ruleset, permission or promotion. Approve Work and Inspect Work follow separately, one at a time.
