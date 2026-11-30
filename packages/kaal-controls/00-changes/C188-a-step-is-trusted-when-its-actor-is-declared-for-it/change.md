# C188 change

## Reason

The Owner asked (29 Nov) for a PLAN for what AID, the KAAL Apps, can run for the strategies: a ratchet tightening, a census gathering, a drift correction, the identities and permissions they need, and how a judge trusts what an App wrote into history. Controls is pure and holds no platform or credential, so it cannot hold the identities, and the Apps belong to the setup. What is missing in Controls is the judgement itself: a step done by an actor that is not declared for it, or an action nobody declared, looks the same in the history as a legitimate one. This Change adds one pure function and its Skill reference.

## PLAN

1. Record the intent I52, the Requirement F247 and the Cases T1839 to T1841 (plain `.test.mjs`), enduring and RED now.
   - T1839: `judgeTrustedSteps({ complete, steps, trust })` passes steps whose actor is declared for their strategy and action (also none), fails each other step and names it (`untrusted-actor`, or `undeclared-step` when no one is declared for the action), in the order of the ids, judges each step on its own, compares exactly, and says UNKNOWN with a cause for an incomplete run, unreadable or repeated steps or declaration and a step whose actor is missing.
   - T1840: `references/trusted-steps.md` exists, is reached from `adapter.md`, names the function, its inputs and answers and the strategies, says the library verifies no identity and holds no credential, that identities, permissions and the declaration are the setup's, that a correction is still judged afresh just before it acts and an undeclared live item is never corrected, that a trusted step authorizes nothing, and that UNKNOWN is not trusted, and names no platform, App, repository or workflow.
   - T1841: pure and deterministic: no import, no clock, environment or service, no setup named, arguments unchanged and accepted frozen, the same answer whatever the order of steps and of the declaration.
   - All three run GREEN against a scratch implementation (not committed: `scripts/trusted-steps.mjs`, `references/trusted-steps.md`, one link line in `adapter.md`): the package suite stays GREEN. Ten mutations each caught: completeness ignored, the strategy or the action left out of the match, a later step hidden by an earlier finding, a repeated id or declaration accepted, the two findings swapped, the order of the ids ignored, a FAIL turned into a pass, and an unreadable actor accepted.
2. `00-changes/C188-.../planned-red.json` (schema `kaal-change/planned-red@1`, `{ id, reference }`, `reference: controls/C188`) lists T1839 to T1841. `test/plan-register.json` mirrors them until C220's DO removes the lane. No script, workflow, flag, ruleset or App change in the PLAN.

## DO

Not authorized by this PLAN. On its merge into the collector `kaal/controls/trusted-steps`: add `scripts/trusted-steps.mjs` and `references/trusted-steps.md`, and one link line in `adapter.md` placed before the heading "Four independent facts" (away from the lines other collectors add); the entries of the three Cases leave `planned-red.json` and the mirror as each turns GREEN. Evidence in `change.md`: the package lane GREEN.

## For the setup (not part of this Change)

What AID runs, which identity may run it and with which permissions, and where its history is read, are Release's and Hosting's. A step is recorded with the actor that the platform's own record gives. A setup that wants a ratchet tightened by an identity declares `{ strategy: 'ratchet', action: 'tighten', actor: <identity> }`, gathers the recorded steps of a change, and hands both to `judgeTrustedSteps` with `complete: true` only when it read every step. The drift correction keeps its own rule from C187: judge afresh just before acting, and never correct a live item that no declaration names. Creating an App, its credentials and its permissions needs the Owner's go as before.

## Not here

Reading history, naming actors, creating or changing an App, credentials, permissions, scheduling, any WIRE, flag, ruleset or workflow change, and any publish. This is not an npmjs gate.

## Order

Behind the delivery promotions. It does not depend on another Controls Change.

## DO evidence

Added `scripts/trusted-steps.mjs` (pure, no import), `references/trusted-steps.md` and the link line in `adapter.md`. T1839 to T1841 are GREEN, and their entries left `planned-red.json` and the temporary mirror together. The package lane is GREEN. No Case changed after the PLAN, and no workflow, ruleset, flag, App or other package was touched.
