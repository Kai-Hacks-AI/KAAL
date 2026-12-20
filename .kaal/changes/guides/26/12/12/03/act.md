# ACT - GUIDES CHG19, RH2, an authoring eval of the packed artifact

This retrospective closes CHG19 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4911](https://github.com/Kai-Hacks-AI/KAAL/pull/4911), its amendment 1 [#4979](https://github.com/Kai-Hacks-AI/KAAL/pull/4979) and the DO [#4978](https://github.com/Kai-Hacks-AI/KAAL/pull/4978), all approved by the CPO. It ran no eval, chose no evaluator, re-pinned no digest, wired nothing and published nothing.

## Liked

- **RH2 is derived from GUIDES' intent.** Three authoring tasks (author, improve, script) cite INT1 and INT2; INT3 (why guidance must be evaluated) is stated for the evaluation as a whole in `kaal.intent`, not forced onto a task. The CPO's HOLD found that association artificial, and the standard gained eval-level intent through amendment 1 (TC82) before the DO used it.
- **The scorer was tested before anyone ran an arm.** A reference solution earns every assertion and the top on every criterion; deliberately poor solutions earn clearly less. Negative pilots (a tampered installation, a stray or changed file, a rewritten `AGENTS.md`, a file added to or deleted from the supplied Skill, an installation nobody supplied, an edited manifest) each fail "nothing outside the Skill was changed".
- **The CPO's second correction made the baseline immutable.** The scorer first exempted arm-supplied infrastructure by path. It now rebuilds each arm's baseline from the pinned tarball (`AGENTS.md`, the Skill folder without `scripts/`, a fresh installation compared byte for byte), so additions, changes and deletions all fail.
- **The evaluator never re-pins** is written in the Evaluator chapter and in REQ15: on a digest mismatch it stops and reports to GUIDES.
- **CI at the DO head:** `test:source` 74 of 75 GREEN (TC64's RH1 test RED, accepted) and `test:changes` 96 of 96 GREEN; TC75 4 of 4 and TC82 4 of 4. `verify eval RH2 --definition` PASS.

## Learned

1. **A check by path is an exemption.** "Ignore what the arm supplies" looked like an arm baseline but let an agent change the supplied files. Comparing with a baseline rebuilt from the pinned artifact closes it; a scorer should never trust a folder it can rebuild.
2. **A requirement gap can sit in the standard, not the eval.** INT3 could not be cited honestly from any task. The fix was one PLAN amendment to the standard (TC82) first, not a workaround in RH2.
3. **TC19 forbids hand-written JavaScript in the package**, so every fixture and script of the rehearsal is TypeScript. Plan fixtures with that in mind.
4. **Pins go stale with the package.** The digests in `evals.json` pin the artifact built before later changes (the eval rule of amendment 1, CHG22's consumer `AGENTS.md`). They must be re-pinned before any run.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| RH2 digests match the current packed artifact | stale | a re-pin by GUIDES in its own PR, with the Owner's authorization, before any run |
| The scorer on real agent work | not run; the pilot shows references and poor solutions only | an authorized run (none is authorized) |
| TC64's RH1 test | RED, accepted by the Owner | RH1 replaced by RH2 as the standing rehearsal, then TC64 reconciled |
| Whether the tasks are hard and fair | not shown by a citation | the qualitative review of the tasks before any run |
| TC46, TC47, TC55 | UNKNOWN by design | their blocks' evidence (parked) |

## Longed For

The promotion of this collector to main, then the Owner's authorization to re-pin RH2's digests and, separately, the Owner's go and choice of evaluator for a run. None is given.
