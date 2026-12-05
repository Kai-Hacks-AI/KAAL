---
id: CHG4
guid: 58dcde90-d9c6-46fb-8d3a-488bbdded362
---

# PLAN - kaal-changes: gaps are GAP<n> and blocks are BLK<n>

## Why

Kai's ruling (12-05): a gap id of one letter (`G1`) is too short and unclear, five letters is too long, and three letters is the common form (`REQ`, `NFR`). Change ids are `CHG<n>` (Kai's yes: the market convention, ITIL and ServiceNow), gap ids `GAP<n>` and block ids `BLK<n>`.

## The move

Current truth: Changes, gaps and blocks are `C<n>`, `G<n>` and `B<n>`. Intended truth: [REQ7](../../11-requirements/REQ7.md). The conformance check K8 flags a Change, gap or block whose id (and, for a Change, its folder `02-changes/CHG<n>`) does not match.

- [gaps/GAP1](gaps/GAP1-ids-are-not-three-letters.md) targets REQ7 alone. It is open while the target Case [K8](../../11-requirements/test-cases/K8.test.ts) is RED. K8 is RED at this PLAN: conformance has no k8 yet. That is the expected RED.
- No blocks: this needs nothing from any other capability.

## Status: READY for DO once this PLAN merges

## Existing Changes

No sweep and no rewrite. C1 to C3 keep `C<n>`, `G<n>` and `B<n>` until each is next touched, and then switch over (a Change that is being amended or done under a DO adopts the new ids in that work). K8 reports them as non-conformant until then; nothing is exempted silently, as with K3. New Changes use `GAP<n>` and `BLK<n>` from now on, and this Change does (CHG4, GAP1).

## Out of scope

The C1 DO (#3883), the Skill and reference text (the reference states the id forms in the DO), and any other capability's Changes. Folder names under `02-changes` follow the same rule when a Change is touched.
