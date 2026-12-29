# ACT - Engineering CHG81: a correct publication can pass, with no control weakened

This retrospective covers [CHG81](../../../../../../../engineering/.kaal/02-changes/CHG81/plan.md), the reconciliation of the confirm job's obsolete provenance STOPGAP with the verified provenance, the Owner-authorized follow-up to CHG80's finding 1. Its pull requests, all merged into the collector `kaal/engineering/provenance-stopgap`:
- PLAN [#5362](https://github.com/Kai-Hacks-AI/KAAL/pull/5362), amendment 1 [#5371](https://github.com/Kai-Hacks-AI/KAAL/pull/5371) (where the job reads; the records restated by name), amendment 2 [#5374](https://github.com/Kai-Hacks-AI/KAAL/pull/5374) (CHG30 GAP2 pins the retired read: five tests named);
- DO [#5376](https://github.com/Kai-Hacks-AI/KAAL/pull/5376).

The collector was synced with main first ([#5370](https://github.com/Kai-Hacks-AI/KAAL/pull/5370)) because the DO builds on CHG80's fixture, which reached main with its promotion ([#5369](https://github.com/Kai-Hacks-AI/KAAL/pull/5369)).

## What changed

One production source file, `engineering/13-source/github/workflows/kaal-publishing.yml` (the source only; the installed copy under `.github/workflows/` is untouched, so the drift Case TC725 reports it until a separate WIRE, which is not raised):
- The confirm job no longer reads `identities.provenance` from `npm view dist-tags`, which npm never states. The step receives the HOSTS observation (`PROVENANCE_OBSERVATION`, the file the relation block judges, made with Engineering's pinned verifier).
- No observation, or one that is not PASS: UNKNOWN, provenance unobserved. A verified observation: its SLSA repository must equal `https://github.com/<publishing.json github.repository>`; another repository is FAIL; no repository named is UNKNOWN. A correct publication now ends PASS.
- The workflow stays PACKAGES' comparison with the declared publisher, the commit stays the relation block's, and the absent-receipt FAIL is untouched.

Cases: TC795 (a correct publication passes), TC796 (11 CHG80 verdicts keep their verdict), TC797 (correct PASS, another repository FAIL, another workflow FAIL by PACKAGES, no observation UNKNOWN). Restated by name, per the amendments: CHG80's TC794 leg-B positive, its fixture record P-B and report rows (R5 and S2 keep FAIL, only their reason text changes); CHG30 GAP2 tests 1, 4, 5, 7 (harness only) and 11 (repository FAIL, none UNKNOWN; workflow and commit relocated to TC797 test 3 and CHG80's R3). One restatement the amendments did not name and the DO disclosed: CHG80's join check skipped any read with a `//` default, so moving the dispatch-commit read dropped it; it now counts `// empty` reads as required, and the report's join line is unchanged.

## Test results

Linux, Node 24, in a normal checkout, HOSTS built. Same 74 Case files at baseline (collector head `a8220508`) and final, run to completion (list in `/mnt/project-files/engineering/chg81-do/regression-file-set.txt`, evidence in `.../regression-and-mutations.md`).

| | baseline | final |
|---|---|---|
| tests | 539 | 539 |
| pass | 534 | 535 |
| fail | 5 | 4 |
| skipped, cancelled, todo | 0 | 0 |

Baseline failures: TC795 (the RED this Change is for), CHG37 GAP1 x3 (`REPO` and `GITHUB_WORKSPACE` unbound variables in that Change's fixture), CHG46 GAP2 x1 (`EISDIR`). Final: the same four, for the same reasons. TC797 (4 tests) is outside the baseline set: RED 3 of 4 against the retired workflow (the workflow assertion is a guard), GREEN 4 of 4.

Mutations, each shown RED: the dist-tags read reinstated; the repository comparison removed; an absent observation passed; another repository only UNKNOWN; the relation block ignoring another commit (the relocated commit control). The five CHG30 GAP2 tests are RED against the retired read and GREEN now.

`observe engineering standard` was red on the DO PR for the known TC725 workflow-drift finding only, and is not waived: it clears with the WIRE.

## Liked

- **The Owner's amendment gate worked:** the full run found five tests pinning the retired read, and none was edited before an amendment named it.
- **Relocation, not deletion:** the job's workflow and commit sub-assertions moved to Cases that judge them where they are now judged, and each relocated control was shown RED when broken.

## Learned

- **Search for the field, not only the message.** My pre-DO search for the old reason text missed a Case that supplied the retired field; the full Case-set run caught it. Amendment 1's expectation that CHG37 TC614 is green was wrong: it was red at baseline for an unrelated reason. Compare reasons, not names.
- **A tolerant reader can hide a requirement:** a `// empty` default is still required for a PASS.

## Lacked

- **The WIRE.** The installed workflow is unchanged, so main's live confirm job still ends UNKNOWN for a correct publication until the WIRE, which needs the Owner's own go on the exact PR.
- **A real publication.** Everything is offline and recorded; this is not end-to-end publishing assurance.

## Longed For

- **The promotion of CHG81,** reviewed separately.
- **CHG37 TC614's harness** (`REPO`, `GITHUB_WORKSPACE`), red at baseline and untouched here.

## Closed

The Change step is closed on its collector `kaal/engineering/provenance-stopgap`. Nothing is claimed about `main` before the promotion. It makes no WIRE, activation, variable, ruleset, authorization, tag, pin, candidate selection, staging or publication. The HOSTS rc.2 HOLD and GUIDES CHG30 BLK1 remain.
