# ACT - GUIDES release readiness record (CHG23)

This closes CHG23 (PLAN [#5058](https://github.com/Kai-Hacks-AI/KAAL/pull/5058) with amendments 1 [#5070](https://github.com/Kai-Hacks-AI/KAAL/pull/5070) and 2 [#5080](https://github.com/Kai-Hacks-AI/KAAL/pull/5080); DO 1 [#5067](https://github.com/Kai-Hacks-AI/KAAL/pull/5067) and DO 2 [#5081](https://github.com/Kai-Hacks-AI/KAAL/pull/5081); records `.kaal/changes/guides/26/12/13/01` and `02`), approved by the CPO at each step. It published nothing, wired nothing, ran no Pick, Pack or demonstration and removed no `private`.

## Liked

- The record states what is on main and what still needs the Owner, row by row, and authorizes nothing. Observed rows are checked against their sources; decision rows carry a reference.
- The CPO's two catches were taken at their root: TC84 first compared only the evidence, not the record's state text, and the DO text said it did. The Case changed before the record, behind its own PLAN amendment, and mutations of the record showed the assertions detect a stale row.
- The consumer demonstration is now a named gate before publication.

## Learned

1. **A DO text must say only what the Case does.** The first DO claimed a comparison TC84 did not make; the CPO read the diff, not the claim.
2. **A Case amendment goes through the PLAN first, even when it is only a required name** (amendment 2): the Case, then the record.
3. **When the record already agrees, GREEN is the honest result.** The evidence that the assertions bite is a mutation, not a staged RED.

## Lacked

| Observation | Outcome | Evidence still needed |
|---|---|---|
| The consumer demonstration | not run | a fresh install outside the repository from the release tarball (both digests verified) and the published SHARES, exercising `help` and a representative GUIDES check; recorded in the row |
| Pick and Pack at main | not run | the Owner's go, both digests verified |
| Whether Pick resolves once `private` is dropped | unknown | PACKAGES' answer, then the `private` removal Change |
| The first publish | not done | the Owner's go: tag and rc.0 under `next` |

## Longed For

Promotion of this collector to main (Promoting). Then the Owner's decisions, one at a time: remove `private: true`; Pick and Pack with both digests and the consumer demonstration; tag and publish `0.0.1-rc.0` under `next`. The Release object is a separate roadmap step.
