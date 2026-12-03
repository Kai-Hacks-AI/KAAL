# C334 change

## Reason

Handover 10 (3 Dec): Assignment, the fourth strategy of the Owner's list, is practised and not defined. USE KAAL first. Retrieved from main (verified from files):

- Missing semantics: no intent, requirement or guide calls Assignment a strategy; the name is only a list item (I75, C283, the readiness view, whose Assignment row says "practised but not formalized").
- Existing practice and a judge: `judgeTrustedSteps` (C188, I52, F247, Cases T1839 to T1841, guide `trusted-steps.md` reached from `adapter.md`) already judges whether each recorded step was done by an actor declared for that action of that strategy. It is a helper of the adapter in the Skill, so an agent that looks for Assignment does not find it.
- Missing evidence: nothing on main judges which role did which step of KAAL's own work.
- Missing understanding or retrieval: not testable, because there is no reference to find.

## PLAN

1. Record I81, F305 (defined and guided), F306 (it reuses the trusted steps judge), F307 (it is on the readiness view), A247 and the Cases T2300 to T2305, plain `.test.mjs`.
   - T2300: `references/assignment.md` defines Assignment, says what it is for and when to choose it, names the judge and its three answers, and calls it a strategy. RED now.
   - T2301: the boundaries (not authorization, not execution by the AID and PUSH Actors, not identity, the assignments are the consumer's), what it cannot tell (UNKNOWN is not trusted, an unassigned action is a finding), and no platform, App, repository or work item. RED now.
   - T2302: `trusted-steps.md` leads to `assignment.md` and back, and the adapter link stays. RED now.
   - T2305: the two examples of the guide, run through `judgeTrustedSteps`, give PASS and `untrusted-actor`. RED now.
   - T2304: the Assignment row of the readiness view cites `assignment.md`, still names what is unverified and is not Proven. RED now.
   - T2303: no second judge decides who did a step (`trusted-steps.mjs` has one export and no assignment script or library exists). **GREEN today, and kept GREEN on purpose.** It is a guard for a property that already holds, not a planned red: no red is made for the process (the unexpected GREEN rule of handover 10). It tells the DO that the judge is reused, and the cause is existing implementation that lacked a definition.
   - The five RED Cases run GREEN against a scratch DO (`references/assignment.md`, one link line in `trusted-steps.md`, one cell of the readiness view) with the whole package suite (187 of 187); eight mutants are each caught by a Case: the strategy sentence, the authorization boundary, the execution boundary, a platform named, UNKNOWN made fine, a wrong example finding, no link back, a row without the citation, and a second judge.
2. `planned-red.json` lists T2300, T2301, T2302, T2304 and T2305. No script, workflow, flag, ruleset or wiring change in the PLAN.

## The DO

`references/assignment.md`, one link line in `references/trusted-steps.md` and the Assignment row of `readiness.md`. The entries leave `planned-red.json` as each Case turns GREEN.

## Open questions for the Owner (not decided here)

- This reading takes Assignment to be who did a step against who was assigned, with `judgeTrustedSteps` as its judge. If the Owner means more (for example assigning work to actors before it is done, which would be closer to Dispatch), that is a further Change, and this one does not preclude it.
- The Owner's roles of human, observer, worker and actor apps are not recorded; this Change gives the consumer the place to record them and does not name them.

## After this Change (not here)

Name Assignment in the Strategy Decider tree (C330) when both are on main, the uncoached discovery exercise for it, and the consumer's own assignments (Release and Engineering).

## Not here

A new judge, any consumer's assignment table, identities, App permissions, wiring, activation and publication.
