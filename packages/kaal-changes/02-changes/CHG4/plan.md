---
id: CHG4
guid: 58dcde90-d9c6-46fb-8d3a-488bbdded362
---

# PLAN - kaal-changes: gaps are GAP<n> and blocks are BLK<n>

## Why

Kai's ruling (12-05): a gap id of one letter (`G1`) is too short and unclear, five letters is too long, and three letters is the common form (`REQ`, `NFR`). Change ids are `CHG<n>` (Kai's yes: the market convention, ITIL and ServiceNow), gap ids `GAP<n>` and block ids `BLK<n>`.

## The move

Current truth: Changes, gaps and blocks are `C<n>`, `G<n>` and `B<n>`. Intended truth: [REQ7](../../11-requirements/REQ7.md). A conformance check flags a Change, gap or block whose id (and, for a Change, its folder `02-changes/CHG<n>`) does not match.

- [gaps/GAP1](gaps/GAP1-ids-are-not-three-letters.md) targets REQ7 alone. The target Case [TC1](../../11-requirements/TC1.test.ts) sits beside REQ7 and is RED at this PLAN (the check does not exist yet): the expected RED. The change Case [TC2](gaps/TC2.test.ts) verifies the gap's own delta directly: it reads this package and asserts the delta, and it does not read the target Case's outcome or any Observer report.
- No blocks: this needs nothing from any other capability.

## Status: READY for DO once this PLAN merges

## Existing Changes

No sweep and no rewrite. C1 to C3 keep `C<n>`, `G<n>` and `B<n>` until each is next touched, and then switch over (a Change that is being amended or done under a DO adopts the new ids in that work). The check reports them as non-conformant until then; nothing is exempted silently, as with K3. **Element guids are preserved in every migration:** only the id (and the file or folder name) changes, never the guid, so links by guid stay valid. New Changes use `GAP<n>` and `BLK<n>` from now on, and this Change does (CHG4, GAP1).

## Amendment 1: the id rule is verified through a documented public check

Owner decision (option B, 12-05): CHANGES exposes a documented public check interface that reports conformance facts, so the target Case verifies behaviour directly without reaching internals and without executing another Case. The CPO held #3946 because TC1 imported the internal `conformance.k8`. TESTS observation and CONTROLS judgement stay outside: the check reports facts and never a verdict.

- [REQ8](../../11-requirements/REQ8.md) states the check, and [the check component](../../12-architecture/components/check.md) documents its contract: `check(pkg?)` returns `Fact[]`, each `{ rule, element, found, expected }` for REQ4 to REQ7, with no verdict field. It reads only and never runs a Case.
- [TC3](../../11-requirements/TC3.test.ts) is the target Case for REQ8 (RED: the check does not exist yet). [TC1](../../11-requirements/TC1.test.ts) now verifies REQ7 only through `check`.
- GAP1 now targets REQ7 and REQ8. Its change Case [TC2](gaps/TC2.test.ts) also asserts that the check component documents `check`, still reading the package directly.
- Paths: C1 is promoted, so the reference is `skills/kaal-changes/references/change.md` and the fixture is `11-requirements/conformance.ts`. The DO moves TC1 and TC2 onto them and keeps both contributions; the check is `11-requirements/check.ts`, shipped as `dist/11-requirements/check.js`.
- The precise interface design is the CTO's: this is the minimal contract that lets TC1 and TC3 verify.

## Out of scope

The C1 DO (#3883), the Skill and reference text (the reference states the id forms in the DO), and any other capability's Changes. Folder names under `02-changes` follow the same rule when a Change is touched.
