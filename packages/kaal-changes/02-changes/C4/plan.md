---
id: C4
guid: 58dcde90-d9c6-46fb-8d3a-488bbdded362
---

# PLAN - kaal-changes: gaps are GAP<n> and blocks are BLK<n>

## Why

Kai's ruling (12-05): a gap id of one letter (`G1`) is too short and unclear, five letters is too long, and three letters is the common form (`REQ`, `NFR`). Gap ids are `GAP<n>` and block ids are `BLK<n>`.

## The move

Current truth: gaps and blocks are `G<n>` and `B<n>`. Intended truth: [REQ7](../../11-requirements/REQ7.md). The conformance check K8 flags a gap or block whose id is not `GAP<n>` or `BLK<n>`.

- [gaps/GAP1](gaps/GAP1-gap-block-ids-are-one-letter.md) targets REQ7 alone. It is open while the target Case [K8](../../11-requirements/test-cases/K8.test.ts) is RED. K8 is RED at this PLAN: conformance has no k8 yet. That is the expected RED.
- No blocks: this needs nothing from any other capability.

## Status: READY for DO once this PLAN merges

## Existing Changes

No sweep and no rewrite. C1 to C3 keep `G<n>` and `B<n>` until each is next touched, and then switch over (a Change that is being amended or done under a DO adopts the new ids in that work). K8 reports them as non-conformant until then; nothing is exempted silently, as with K3. New Changes use `GAP<n>` and `BLK<n>` from now on, and this Change does (GAP1).

## Out of scope

The C1 DO (#3883), the Skill and reference text (the reference states the id forms in the DO), and any other capability's Changes.
