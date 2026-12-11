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

## Amendment 1: cross planning is negotiation, not cross-verification (narrow, before the DO)

The Owner/CPO corrected the semantics on the DO [#4774](https://github.com/Kai-Hacks-AI/KAAL/pull/4774): cross planning is negotiation, not cross-verification. The chain "Block <-verifies- plan Test Case -verifies-> the supplier's Change" above is withdrawn.

- **Negotiation is not CHANGES'.** Cross planning is negotiation between capabilities: a Block belongs to PLANS and points at a Plan, and may reference a Gap of another capability; Block and Gap both describe reality, may stand indefinitely and imply no commitment and no supplier Change. CHANGES owns the Change and the Gap only, knows nothing of Plans or Blocks, and therefore states nothing about a Block's reference; that is PLANS' to define (a need, below). An earlier draft of this amendment gave Blocks a `gap:` field in the CHANGES standard; it is withdrawn.
- **No Test Case leaves its package.** A Test Case verifies elements of its own package, a Gap here (a Block or a Plan is PLANS'), and never a Change, the supplier's or its own, or any guid outside its package. The exception of "a plan Test Case beside a Block" is withdrawn, so the 12-04 rule holds for every Test Case.
- **A Change closes its Gaps.** The delivery of a Change is derived from the evidence of its own Gaps and never from a foreign Gap. The listing's coverage of blocks, from amendment 2 of [CHG6](../CHG6/plan.md), is the recorded semantic debt (readiness evidence read as delivery); this amendment does not change it.
- **Changed elements.** [REQ19](../../11-requirements/REQ19.md), the target Test Case [TC26](../../11-requirements/TC26.test.ts), the change Test Case [TC27](gaps/TC27.test.ts), [GAP1](gaps/GAP1-cross-planning-has-no-place-in-the-standard.md) and [the check component](../../12-architecture/components/check.md) are rewritten to these semantics. Both Test Cases stay RED until the DO.
- **Needs.** TESTS no longer needs to accept a foreign `verifies` guid; the earlier need is withdrawn. PLANS: a Block may reference a Gap of another capability, opaque and as written; its form and its check are PLANS' to define.

## Amendment 2: a Change is never a verification target, the package's own included (narrow, before the DO)

The CPO approved amendment 1 and asked that the DO explicitly reject, and test, a Change of the package as a verification target, not only a foreign guid. [REQ19](../../11-requirements/REQ19.md) and [the check component](../../12-architecture/components/check.md) state the fact: a `verifies` guid that is the guid of a Change of the package (its record `change.md`, or the `plan.md` of a legacy Change that has no record) is reported with rule REQ19, `found` "Change <guid> as a verification target", `expected` "a Gap of this package". [TC26](../../11-requirements/TC26.test.ts) gains a test for it and [TC27](gaps/TC27.test.ts) names a local Change as well; both are RED until the DO.

A Plan is not a Change: the `plan.md` of a Change that has a record has an identity of its own, belongs to PLANS and is a legitimate verification target, so the check reports nothing for a Test Case that verifies it. Only where a legacy `plan.md` carries the identity of the Change is that guid the Change's. TC26 covers both the negative cases (record guid, legacy plan guid) and the positive case (the distinct Plan guid).
