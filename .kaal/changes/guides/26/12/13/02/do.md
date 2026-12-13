# DO 2 - consumer demonstration in the publication gate (CHG23)

PLAN amendment 2 ([#5080](https://github.com/Kai-Hacks-AI/KAAL/pull/5080), CPO-approved) adds the independent consumer demonstration to the publication gate. This DO follows it in the order the standing rule asks: the Case first, then the record.

## What changed

- **TC84** requires one more named item, `consumer demonstration` (a decision row). Its own commit comes first: against the record of DO 1 it is RED (2 of 4 tests fail: the item is missing, so its state and its reference are missing).
- **`14-operations/release-readiness.md`** gains the row: not run; an independent fresh install outside the repository from the actual release tarball (both digests verified) and the published SHARES, exercising `help` and a representative GUIDES check (the CPO's note on #5080), as TESTS CHG14 did; release condition `demonstrated`; evidence of the run is recorded in the row when it exists. TC84 is GREEN (4 of 4) after the record change.

## Not this Change

The demonstration is not run and nothing is authorized by this row. No publication, `private` removal, Pick or Pack.
