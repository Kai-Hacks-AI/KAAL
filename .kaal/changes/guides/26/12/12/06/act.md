# ACT - GUIDES RH2 re-pin

This closes the re-pin of RH2's digests (DO [#5009](https://github.com/Kai-Hacks-AI/KAAL/pull/5009), record `.kaal/changes/guides/26/12/12/05/do.md`), authorized by the Owner and approved by the CPO. It ran no eval, chose no evaluator, wired nothing and published nothing.

## Liked

- Only the two digests of `kaal.digests` changed; the intents, tasks, four BASS arms, repeats, criteria and scoring are byte for byte as approved.
- The pin reproduces: two Pick and Pack runs from one tree give identical content and tarball integrity, and a fresh installation of the tarball reads `verify eval RH2 --definition` PASS.

## Learned

1. **A stale local `dist/` misleads.** A first check against a leftover `dist/` read UNKNOWN `INTENT_UNCOVERED`, because that build predated the eval-level intent rule. The packed tarball, installed fresh, is the only authority for what an evaluator sees; check there.
2. **The pin follows the content, not the version string.** `0.0.1-rc.0` did not change while the content did, so the version can never tell whether a pin is current; only the digests can.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| The pin matches the artifact an evaluator rebuilds | pinned and reproduced locally | the evaluator's own rebuild at run time |
| Any later package change | invalidates the pin | a new re-pin with the Owner's authorization |
| TC64's RH1 test | RED, accepted by the Owner | RH1 replaced by RH2, then TC64 reconciled |

## Longed For

Promotion of this collector to main. The run, the evaluator and publication remain separate Owner decisions.
