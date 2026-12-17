# ACT - GUIDES RH3, a targeted re-evaluation of the rc.0 artifact (CHG25)

This closes CHG25 (PLAN [#5107](https://github.com/Kai-Hacks-AI/KAAL/pull/5107) with amendments [#5108](https://github.com/Kai-Hacks-AI/KAAL/pull/5108), [#5109](https://github.com/Kai-Hacks-AI/KAAL/pull/5109), [#5110](https://github.com/Kai-Hacks-AI/KAAL/pull/5110); DO [#5111](https://github.com/Kai-Hacks-AI/KAAL/pull/5111), record `.kaal/changes/guides/26/12/13/06/do.md`), CPO-approved at each step. It ran no evaluation, no release Pick or Pack, no demonstration, no tag, no authorization record and no publication.

## Liked

- The Cases first: TC88 and TC89 were RED on the PLAN and GREEN on the DO; the CPO's two later corrections each arrived with a RED test before the fix.
- The Owner's separation of the instrument from the target removed the exception to the agreed scope: the gate is a candidate for rc.1, and the tagged rc.0 artifact carries none of it.
- The targeted declaration is checkable evidence (identifiable earlier evaluation that PASSES, basis digests, no agent-facing change, approval named), not two strings.

## Learned

1. **A change to the evaluation instrument that ships in the product changes the product being evaluated.** The gate lives in the delivered scripts; only the order (tag at M before promotion) keeps the target clean.
2. **Evidence that is accepted but not on main cannot be a precondition on main.** RH2's run lives on the permanent draft #5027, so the gate accepts a reference to where it is kept; a review control then checks it.
3. **The reused scorer was on a branch, not on main.** RH3 takes RH2's final scorer from the preparation branch byte for byte; main's RH2 still carries the first scorer.
4. **CI is an execution mechanism, not the verification authority** (Owner). The TESTS observer regression in CI makes those steps UNKNOWN; direct Case execution at M is the evidence.

## Lacked

| Observation | Outcome | Evidence still needed |
|---|---|---|
| Pins of the artifact at `M` in RH3 | placeholders | the Owner's authorization, then the pin as its own step |
| Pick and Pack at `M`, both digests, built twice | not run | the Owner's go and a named `M` |
| RH3 execution (12 cells, delivery checks, blind grading) | not run | the Owner's authorization and the evaluator the Owner chooses |
| Validation of #5027, run 261212-01 and the Owner's acceptance before RH3 runs | not done | CPO's condition before execution |
| Direct Case execution at `M` with complete output, environment and exit codes | not run | the Owner's go at the release step |
| Tag at `M`, authorization record, publication | not done | the Owner's own go for each |

## Longed For

Promotion of this collector to main only after the rc.0 tag exists at `M`. Then the Owner's decisions, one at a time.
