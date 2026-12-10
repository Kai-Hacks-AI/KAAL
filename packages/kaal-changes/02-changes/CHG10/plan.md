---
id: PLN10
guid: 06416568-9e65-4b7b-a769-06ab0abacecf
---

# PLAN CHG10 - kaal-changes: cross planning, a plan Test Case names the supplier's Change

## Why

Kai (12-10): plans and solutions are different things, and we need cross planning. A consumer's Block is an external need on a supplier. Today a Block is verified only by a Test Case that reads the supplier's Observer report, and no Test Case may reach into another package (12-04). For planning, the consumer must be able to say which Change of the supplier it waits on, so that the dependency is a chain of verification and not a prose reference: Block <-verifies- plan Test Case -verifies-> the supplier's Change.

## The move

Current truth: the standard says nothing about a guid that is not an element of the package, so a Test Case that names one is neither allowed nor reported. Intended truth: [REQ19](../../11-requirements/REQ19.md) and [the check component](../../12-architecture/components/check.md): a plan Test Case beside a Block may name, besides the Block, the guid of a Change of another package, as written; any other Test Case names elements of its own package only; the public check reports every guid outside the package as a fact.

- [GAP1](gaps/GAP1-cross-planning-has-no-place-in-the-standard.md) targets REQ19. The target Test Case [TC26](../../11-requirements/TC26.test.ts) sits beside REQ19 and is RED at this PLAN (the planned RED). The change Test Case [TC27](gaps/TC27.test.ts) verifies the gap's own delta directly and dies with the Change.
- No blocks. What the other capabilities do with a foreign guid is stated as needs below, not decided here.

## What is part of it, and what is not

- **Opaque, like the release.** The foreign guid is carried as written: CHANGES never resolves it, never reads the supplier's package and imports nothing of the supplier. It is not a status of anything.
- **Only plan Test Cases.** The solution keeps its rule: a Test Case of the solution, and a change Test Case beside a Gap, verify elements of their own package only. The exception is exactly one place, beside a Block.
- **Derivation is unchanged.** The delivery of the consumer's Change is still derived from the Observer report of its own verifying Test Cases (REQ9 of the listing). Whether the supplier's Change is delivered is the supplier's evidence, which the consumer's Observer reads and the plan Test Case reports.
- The DO adds a section on cross planning to the Skill reference and the Skill text.

## Needs on other capabilities, stated and not decided here

TESTS: a Test Case whose `verifies` names a guid outside its package must be accepted by its scan and reported by the Observer as a plain Test Case outcome. RELEASES: nothing needed; the release is composed by the consumer from `delivered`. PLANS: the Block stays PLANS' object; its readiness evidence is the plan Test Case.

## Out of scope

A field in the listing for the foreign guids, resolving a guid, any WIRE, ruleset or publication, and the active Change.

## Status: READY for DO once this PLAN merges
