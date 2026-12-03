# C330 change

## Reason

Observed on 3 December (`/mnt/project-files/dogfooding/learning-record.md`, 18 uncoached Claude Code sessions, gates decided by running them): given the path of the library, 6 of 6 Ratchet sessions used it, with and without the Skill. Uncoached, 0 of 6 Ratchet sessions used `judgeMode`, one Skill session that read `modes.md` still wrote its own, and for Routing 2 of 3 Skill sessions used `judgeMergeRoute` (found by listing the directory) against 0 of 3 without. The index of `SKILL.md` names six references and no strategy script. The CPO's direction on #3753: discoverability needs more than links; organise the Skill from outside to inside (Strategy, Tactics, Operations; Why, What, Where, How); explore a reusable, semi-deterministic Strategy Decider (a decision tree, one question at a time, selectable answers, several strategies, explicit UNKNOWN; the agent understands the situation, the library evaluates the answers); a potential common KAAL Skill pattern with Controls first; a separate Change; do not expand the ART DO. A second comment (3 Dec, #3753) adds the principle USE KAAL, Understand Semantic Evidence: guide agents to retrieve and understand KAAL's own semantics and evidence, and to tell missing semantics, missing evidence and missing understanding or retrieval apart, with the same outside-in order and the Strategy Decider where a choice is conditional.

## PLAN

1. Record I80, F302 (the Skill leads outside in), F303 (the decider evaluates answers), F304 (Controls' tree and the runnable entry), A246 and the Cases T2279 to T2284, plain `.test.mjs`, RED now (each fails by assertion).
   - T2279: `SKILL.md` names `choose.md` within 600 words; `choose.md` goes Strategy, Tactics, Operations, each with Why, What, Where, How in order; it names only strategies whose reference and library exist tells the agent to run the decider, and has a section `USE` that spells the principle (the word KAAL is kept out of the Skill, because T777 forbids it there; renaming it USE KAAL would need an amendment of T777 and F21, which is the Owner's to ask for) and names the three gaps (missing semantics, missing evidence which is UNKNOWN, missing understanding or retrieval).
   - T2280: one question at a time, selectable options, each answer chooses the next question, an unanswered question is asked before any later one.
   - T2281: a multiple question continues every option and gives the union in a stable order; UNKNOWN is explicit and names the question (an option not offered, an empty or repeated choice, a node that says unknown), with the strategies found still listed; nothing is chosen by default.
   - T2282: `checkTree` finds a missing start, a dangling `to`, a cycle, a repeated option, a question without options and an unreadable node; the library has exactly two exports, imports nothing, names no strategy, and is pure.
   - T2283: Controls' tree checks, asks a multiple intent question first and a tactic question after, has an explicit none of these that ends UNKNOWN, and reaches exactly the strategies that exist (Ratchet, Drift, Routing), each with the reference and library that exist.
   - T2284: `scripts/decide.mjs` prints the question or the result as JSON, exit 0, exit 2 for UNKNOWN, and does no platform work.
   - Run GREEN against a scratch copy of the DO, with the whole package suite (187 of 187, so the one added line of `SKILL.md` breaks no other Case, and `decide.mjs` imports its tree as data so that T1710 holds). Eight mutants of the DO are each caught by a Case: an unsorted union, a bad answer accepted, a cycle not checked, an unknown branch ignored, a later question asked first, exit 0 on UNKNOWN, no none-of-these option, and a section of `choose.md` without its Where.
2. `planned-red.json` lists T2279 to T2284. No change to a script, workflow, flag, ruleset or wiring in the PLAN.

## The DO

`scripts/lib/decide.mjs` (`decideStrategy`, `checkTree`), `scripts/decide.mjs`, `references/strategies.json`, `references/choose.md` and one added line in `SKILL.md`. Entries leave `planned-red.json` as each Case turns GREEN. The DO sits in this collector, after the PLAN is approved.

## After this Change (not here)

- Adoption evidence: repeat the uncoached exercises RU and RT (and the same verifier and library-call probe), and report the count against the observed baseline (0 of 6 and 2 of 3). It is evidence of learning, not a pass bar; no strategy is called Proven by it.
- ART joins the tree with the Change that delivers its guide on main (C323), in the same pull request as its readiness row; Assignment joins when it has a reference and a library. Drift and Routing have no adopter on main either, and this Change does not change that.
- The Actor strategies (AID, PUSH) belong to the Actors thread, which may use the same decider with a tree of its own.
- A common home for the decider across packages is Core's decision (Core owns the Skill contract); it is not moved here.
- Tactics questions beyond block or report, and a tree drawn from the strategy records, wait for what the adoption evidence shows.

## Not here

The ART DO, any consumer's wiring, a change to an existing Case, a publication, and any decision that the Skill pattern is common to other packages.
