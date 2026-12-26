# ACT - Engineering CHG80: a controlled, offline provenance demonstration, in two legs

This retrospective covers [CHG80](../../../../../../../engineering/.kaal/02-changes/CHG80/plan.md), the demonstration of which evidence about one candidate exists before publication and which only npm can add after it, run offline with the real pieces. Its pull requests, all merged into the collector `kaal/engineering/provenance-demonstration`:
- PLAN [#5355](https://github.com/Kai-Hacks-AI/KAAL/pull/5355), amendment 1 [#5356](https://github.com/Kai-Hacks-AI/KAAL/pull/5356) (the stage and Confirm jobs cannot be one chain: two legs), amendment 2 [#5359](https://github.com/Kai-Hacks-AI/KAAL/pull/5359) (two findings of the run);
- DO [#5361](https://github.com/Kai-Hacks-AI/KAAL/pull/5361).

An earlier PLAN [#5354](https://github.com/Kai-Hacks-AI/KAAL/pull/5354) was closed unmerged after the Owner-side review (TC793 too weak, TC794 only a placeholder, no reproducibility record); a `plan/*` branch accepts one push, so the revision went to a new branch.

## What changed

No production code. The Change adds, under `engineering/.kaal/02-changes/CHG80/`: the entry `demonstrate-provenance.mjs`, the fixture `gaps/demonstration.fixture.ts` and `gaps/fixed-clock.mjs`, the recorded tarball of `sigstore@2.3.1` (`fixtures/sigstore-2.3.1.tgz`, 9,891 bytes, its sha512 equals the digest npm's recorded attestations name), the Cases TC793 and TC794, and the recorded report `engineering/14-operations/provenance-demonstration.md`.

- **Leg A, before publication, on a synthetic candidate that Pick and Pack really made:** the real `guard`, `tag`, `tag-protection`, `protection-json` and `stage-inputs` blocks of the workflow source, then PACKAGES Ship with only npm doubled. No attestation is read.
- **Leg B, Confirm, on the recorded candidate:** the real steps of the confirm job, PACKAGES Confirm, HOSTS' observation and Engineering's pinned verifier, with HOSTS' fake registry serving the recorded tarball and npm's recorded pair, at one effective verification time (2026-12-22T00:00:00Z, inside the window of the pinned trust material) supplied through a clock preload. The run never reads today's date.
- **No single run joins the legs, and none can offline:** the stage job records its own commit as the dispatched commit and the recorded pair names a commit of another repository. The join is the contract, checked and not run: every field the confirm job reads from the receipt, stage.json and the authorization is one leg A's stage job wrote.
- **The evidence chain:** Dispatch, Release tag, Tag protection, Pack and Stage are exactly "before publication". Exactly one item exists only after publication: P, npm's SLSA provenance and its publish attestation, in Confirm.

## Test results

Linux, Node 24, in a normal checkout, HOSTS built (`npm ci --ignore-scripts && npm run build` in packages/kaal-hosts).

**The Change's own Cases on the final head:** TC793 6 of 6, TC794 22 of 22. The fifteen controlled cases ran as recorded (the positive has two legs): 6 rejecting, 6 UNKNOWN, 2 separation. Thirteen ended as the PLAN named them and two ended differently, which PLAN amendment 2 records:
1. **A consistent candidate ends the confirm job UNKNOWN, not PASS.** The relation block is PASS and PACKAGES Confirm is PASS; the job's own older STOPGAP read of the provenance (`npm view dist-tags`) can never state it and adds UNKNOWN. Main already pins this as TC614 (CHG37 GAP1).
2. **No stage receipt is FAIL at Confirm, not UNKNOWN.**
Neither is changed here, and no UNKNOWN became a PASS.

**Mutations, each shown RED** (exact edits in `/mnt/project-files/engineering/chg80-do/regression-and-mutations.md`): seven edits of the workflow source against TC794 (a stage that reads P; a Confirm that ignores the stopgap UNKNOWN; a missing attestation that passes; the relation block ignoring the dispatch commit; a tag FAIL that passes; stage.json without the dispatched commit; the shallow-checkout check deleted) each made at least one assertion RED; eight edits of the committed report against TC793 (a Pack row marked after, a second row marked after, P marked before, a loose Exists wording, no effective time, the Dispatch row missing, P naming one attestation, the Exists column removed) each made it RED. No mutation passed.

**Regression, the same set and command at baseline and final.** The set is `grep -rlE "kaal-publishing|provenance|engineering/\.kaal/wiring|14-operations|demonstrate" --include=*.case.test.ts engineering packages` minus the two CHG80 Case files: 71 files, listed in `/mnt/project-files/engineering/chg80-do/regression-file-set.txt`.

| | baseline `590b3fdd` | final `7214f171` |
|---|---|---|
| tests | 510 | 510 |
| pass | 506 | 506 |
| fail | 4 | 4 |
| skipped, cancelled, unexecuted | 0 | 0 |

The four failing on both sides, for the same reasons, are not ours: CHG37 GAP1 (3 tests, `REPO: unbound variable` in that Change's fixture) and CHG46 GAP2 (1 test, `EISDIR`). The merge of #5361 into the collector added nothing to these files.

## Liked

- **The pieces compose.** Run for real, the verifier, HOSTS, PACKAGES Confirm and the relation block agreed on every case on first try, apart from the two findings.
- **The Owner's review made the demonstration honest:** a table of exact classifications, one item after publication, a reproducibility record, and a statement of what the run is not.

## Learned

- **A recorded pair binds to bytes and to a commit.** Two legs on two candidates are the honest offline shape; a single chain would need a forged hash.
- **A Case's name can hide a new failure.** My first placement of the entry under `engineering/.kaal/wiring` broke CHG46 GAP2 while the same-named test already failed at baseline for another reason. The reasons, not the names, are compared now, and the entry moved into the Change's folder.
- **A reason in a recorded report must be steady:** ports and synthetic commits were normalised so the committed report equals a fresh run.

## Lacked

- **Candidates that exist:** this is two controlled candidates, not a release rehearsal; signing, Sigstore and npm are exercised only through their recorded outputs, and npm is doubled in leg A.
- **A PASS at the job for a correct publication.** That is finding 1, and it needs its own PLAN (CHG81, PR #5362, authorized by the Owner).

## Longed For

- **The promotion of CHG80,** reviewed separately; the collector is not behind main.
- **CHG81's DO,** which builds on this Change's fixture and starts only after this is on main.

## Closed

The Change step is closed on its collector `kaal/engineering/provenance-demonstration`. Nothing is claimed about `main` before the promotion. It makes no production change, WIRE, activation, variable, ruleset, authorization, tag, pin, candidate selection, staging or publication. The HOSTS rc.2 HOLD and GUIDES CHG30 BLK1 remain.
