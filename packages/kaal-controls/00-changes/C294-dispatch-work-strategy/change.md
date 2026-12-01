# C294 change

## Reason

Definition, aligned by the Owner and CPO on #3633 (1 Dec): Dispatch Work means releasing subsequent authorized Work for execution, an active handover in the Lean sense, from a preceding Work result to the start of the subsequent Work; not necessarily immediate execution. Judge authorizes, Dispatch performs the handover, the consumer defines the flow; a Human, an Agent or a Program may perform it or receive the Work. The strategy therefore acts on a handover (preceding result and subsequent Work, each id and revision), not on one Work identity.

Kai (1 Dec): today's "promotion dispatch" and "sync dispatch" rules are brittle and not proper controls, partly for lack of a Dispatch strategy. The CPO (comment on #3600): work one Act strategy at a time, Dispatch first, starting from KAAL's concrete need, abstracted into a GitHub-agnostic Dispatch Work strategy, aligned on meaning, authorization, guarantees and boundary before any implementation, with a judgement-only portability challenge. Controls leads; Release and Hosting contribute.

Evidence of the brittleness (A232): the current raise decision reads readiness from titles and body chapters, so ACTs whose body is not exactly `## Change` then `## Records` are skipped; stale drafts are left; SYNC #3625 was raised for an incomplete Change; C264's wait for "its turn" almost deadlocked.

## PLAN

1. I69 (the strategy and what it is not), F272 (the decision from verdicts only), F273 (an act without authority, platform-free), A231 (the strategy stated on its own, with its relations record) and A232 (portability challenge, KAAL realization, stages).
2. Cases: T2105 (decision table over the handover, including a missing side and a stale revision of either side), T2106 (determinism, order, idempotence per handover, no input change), T2107 (the decision performs nothing), T2108 (opaque ids of the preceding result and the subsequent Work from three vocabularies, no performer named), T2109 (A231 states the strategy, realizations illustrative). T2105 to T2108 are RED now and listed in `planned-red.json`; T2109 is GREEN with the PLAN.
3. Proof before the PLAN: against this branch T2105 to T2108 fail by assertion ("dispatch.mjs is absent"). Against a scratch implementation of `decideDispatch` (not committed) all five are GREEN, and each of these mutations is caught: nothing-required authorizing, stale read as unknown, a FAIL beside a PASS ignored, the dispatch record ignoring either side of the handover, unsorted causes, a missing-side check removed, a module import. Reversing the order of the required Controls is an equivalent mutation and is not caught by design.

## DO

Not authorized by this PLAN. After alignment with the Owner and CPO: `skills/kaal-controls/scripts/dispatch.mjs` (`decideDispatch`), T2105 to T2108 leave `planned-red.json`. Hosting's actor-neutral mechanics and the KAAL realization are separate Changes (A232).

## Open questions for Kai (answer in this PR)

1. Answered by the Owner and CPO (definition above); the PLAN and Cases follow it.
2. Is the all-PASS composition enough for the first realization, with a Room Control (one promotion at a time, one SYNC for the current promotion) wired by the consumer, or do you want sequencing as a first-class part of the strategy? This PLAN keeps it a Control, never the strategy.
3. Should the stale draft (a PROMOTION whose Work revision moved) be retired by a corrective Control or by a later Act strategy of its own?
4. Which Control categories are mandatory for a KAAL dispatch (Ready, Unclaimed, Room, Unmoved are illustrative here)? The CPO asked that none be decided yet.

## Not here

No library, app, Hosting mechanic, Control, WIRE, flag, ruleset, permission or promotion. Approve Work and Inspect Work follow separately, one at a time.
