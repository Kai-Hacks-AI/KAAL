# DO - GUIDES RH3, a targeted re-evaluation of the exact rc.0 artifact (CHG25)

PLAN [#5107](https://github.com/Kai-Hacks-AI/KAAL/pull/5107) and its amendments (#5108, #5109, #5110) are merged on the collector `kaal/guides/rh3-targeted-eval` (CPO-approved). This DO writes the gate rule and the rehearsal. It runs no evaluation, no Pick or Pack for release, no demonstration, tag or publication, and authorizes none. **The collector is not promoted to main until the rc.0 tag exists at `M`** (Owner, CPO).

## What changed

- **GAP2, the gate** (`13-source/skills/kaal-guides/scripts/eval-rules.ts`, `kaal-guides.ts`): `kaal.targeted` allows fewer repeats and carries the safeguards of REQ19. The result lists `TARGETED_NOT_FULL`; a run under a targeted definition records `targeted.equivalentToFull: false` (UNKNOWN `RUN_TARGETED_MISSING` otherwise). REQ10 points at REQ19.
- **GAP1, RH3** (`20-learnings/rehearsals/RH3/`): `RH3.md` (one Evaluator chapter: target and instrument pinned apart, delivery checks recorded separately, the qualification rule, HOLD on a miss, Bare as the contemporary control and the report of each arm against it), `evals.json` (RH2's three tasks and four arms unchanged, `repeats: 1`, twelve cells, `kaal.targeted` against RH2 with the basis, the approval and the reference to where RH2's accepted run is kept), `files/` (RH2's), `pilot/` (RH2's final scorer, all three corrections, taken byte for byte from the RH2 preparation branch; main's RH2 still carries the first scorer).
- **The pins are placeholders on purpose.** `kaal.digests` is `sha512-AAAA...` until GUIDES pins the artifact built at `M`, with the Owner's authorization, as its own step. Nothing can run before that: the scorer refuses a tarball that is not the pinned one.

## Verified

- TC88 and TC89: 4 tests RED on the PLAN (3 of 3 and 7 of 8 failing); all GREEN here. `kaal-guides verify eval RH3 --definition` is PASS with `TARGETED_NOT_FULL`; RH2 passes the full gate itself.
- The pilot (reference earns the top, the poor solution clearly less, the tampering does not earn every assertion) is `ok: true` for RH3 in a scratch copy with RH2's pins and RH2's tarball, on Node 24.24.0. The real pilot runs on the target tarball at `M`.
- **Instrument and target stay apart (CPO's DO acceptance):** the target tarball the RH2 preparation used contains no `TARGETED_` code in any shipped file (0 files), while the development tree, the instrument, carries it in `eval-rules.ts` only. The scorer given the RH3 definition and a tarball other than the pinned one stops: `the tarball is not the pinned artifact`. The comparison with the real target is repeated at `M`.
- `test:source`: 86 of 87, only TC64's RH1 test RED (accepted by the Owner).

## CPO HOLD on this DO: corrected and covered

- The earlier evaluation must **PASS** the gate; an UNKNOWN no longer qualifies. A run's `targeted.against` must equal the definition's. Both are stated in PLAN amendment 4 (raised in this PR, ahead of the code commit, because the review of the DO found them) and covered by two TC89 tests, RED against the first DO (2 failing), GREEN now (TC88 and TC89: 14 of 14).
- The non-blocking RED from `tests-bin.sh` is reported to the coordinator for Engineering; it is not this Change (root cause and impact on the PR).

## Not this Change

No evaluation, evaluator, Pick or Pack for release, pin at `M`, demonstration, tag, publication, WIRE; the pin and the instrument commit are recorded at their own steps.
