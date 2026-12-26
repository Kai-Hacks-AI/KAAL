---
id: CHG81
guid: e7bbeae0-9153-481e-8184-e79da3ce1460
---

# PLAN - reconcile the confirm job's obsolete provenance STOPGAP with the verified provenance, so that a correct publication can PASS and no control is weakened

## Why

CHG80's offline demonstration (PR #5361, report `engineering/14-operations/provenance-demonstration.md`) found that a fully consistent candidate ends the confirm job **UNKNOWN**: the relation block is PASS (both of npm's attestations authentic by the pinned verifier, bound to the receipt's integrity, naming the dispatched commit) and PACKAGES' Confirm is PASS, and the job's own older read then adds UNKNOWN. The Owner (CPO review of #5359, 26 Dec) authorized this separate, targeted PLAN: reconcile the obsolete STOPGAP with the new verified provenance before HOSTS rc.2; a correct publication must be capable of PASS without weakening controls; the missing-receipt FAIL is retained unless separately justified and approved. The HOSTS rc.2 HOLD remains. **This PLAN authorises no implementation, WIRE, tag, staging or publication.**

## From

`engineering/13-source/github/workflows/kaal-publishing.yml`, confirm job, block `registry-judge`:
- it asks `npm view <name>@<version> dist-tags --json` and reads `.identities.provenance` from the answer. npm's dist-tags never carry that key, so `pv` is always null and the block always adds `UNKNOWN: the provenance (repository, workflow, commit) is not stated by the registry, so it cannot be compared`. The overall outcome is the worst of PACKAGES' and the workflow's own, so **no consistent publication can pass the job**. TC614 (CHG37 GAP1) pins exactly this ("a consistent publication is inconclusive").
- the read is marked STOPGAP: it stood in until HOSTS observed provenance. Since CHG28/CHG62/CHG43 the provenance (repository, workflow, commit) is observed by HOSTS (`observeProvenance`), judged authentic by Engineering's pinned verifier, related to the dispatched commit by the `tag-confirm` relation block, and compared with the declared publisher by PACKAGES' Confirm (provider, repository, workflow, ref).
- what the stopgap was meant to protect, were it ever to read anything: the provenance names the **repository** Engineering expects (`publishing.json` `github.repository`), the **workflow** `kaal-publishing.yml`, and the **commit** the staging run recorded.

## To

1. **The stopgap read of `identities.provenance` from dist-tags is retired.** Provenance is read only from the verified observation (HOSTS), never from `npm view`. A correct publication, with both attestations authentic, bound, naming the dispatched commit and the declared publisher, ends the job PASS (GAP1).
2. **Nothing the stopgap was meant to protect is lost (GAP2).** The three comparisons it stated are kept, now over the verified observation:
   - the repository the verified attestation names equals `publishing.json` `github.repository` (FAIL otherwise);
   - the workflow it names is the one the declared publisher states (PACKAGES' Confirm already compares it with the authorization; the DO names where the workflow's own comparison now reads it, and does not drop it);
   - the commit it names equals the staging run's recorded dispatch commit (the `tag-confirm` relation block already judges this; the stopgap's duplicate is dropped, not weakened).
   Where a comparison cannot be read (no verified observation), the answer is UNKNOWN, never PASS and never silently skipped.
3. **Every control CHG80 recorded stays as recorded:** R2 to R5 and S2 FAIL; U1 to U4 UNKNOWN; **an absent stage receipt stays FAIL** (not changed here; changing it needs its own justification and the Owner's approval); a candidate with no attestation stays UNKNOWN, never PASS.
4. **CHG80's records are restated, not hidden.** TC614 (CHG37 GAP1, first test), CHG80's TC794 and the CHG80 report pin today's UNKNOWN as an observed finding. When the DO makes the positive PASS, those assertions are restated by name in the DO's PLAN amendment (so, never weakened silently): TC614's first test changes from UNKNOWN to PASS only for a candidate whose provenance is verified; it keeps UNKNOWN for a candidate with none.

Not in this Change: any change to PACKAGES or HOSTS, the missing-receipt verdict, the `latest` policy and the versions read (they stay), a WIRE of the changed workflow (a separate WIRE on the Owner's own go), any tag, staging or publication, and the HOSTS rc.2 HOLD.

## Because

A confirm job that cannot PASS for a correct publication is not a control, it is a stop: every real publication would end UNKNOWN and be read past. The remedy is to read the provenance from where it is now observed and verified, and to keep every comparison the old read intended.

## Test Cases

- [TC795](gaps/GAP1-a-correct-publication-can-pass.case.test.ts) verifies [GAP1](gaps/GAP1-a-correct-publication-can-pass.md). RED today: it runs CHG80's leg B (the recorded `sigstore@2.3.1` candidate, real pieces) and asserts the job is PASS with no stopgap finding; today it is UNKNOWN.
- [TC796](gaps/GAP2-no-control-is-weakened.case.test.ts) verifies [GAP2](gaps/GAP2-no-control-is-weakened.md). GREEN today by design (a guard, recorded as a signal and not as a manufactured RED): the FAIL cases (other bytes, another artifact, another dispatch commit, an altered bundle, a contradicted dist-tag, an absent receipt) and the UNKNOWN cases (expired trust material, one attestation missing, no verifier, an unreadable registry) of CHG80 keep their verdict.
- **TC797, named here for the DO** (a Case the DO may write only because this PLAN names it): the repository the verified attestation names must equal `publishing.json` `github.repository`; a candidate whose verified provenance names another repository ends FAIL, and one with no readable observation ends UNKNOWN. It is RED before the DO's change (today the job answers UNKNOWN for both). Its exact assertions are written in the DO, each shown RED against a deliberately broken copy.

**Shown before this PLAN, against CHG80's DO tree (PR #5361, not yet on main):** TC795 is RED (the job answers UNKNOWN), TC796 is GREEN 11 of 11. Neither was manufactured.

**Dependency and order.** These Cases build on CHG80's fixture (leg B, the recorded tarball), which is on main only after CHG80's promotion. The PLAN and its Cases are reviewed now; the Cases are run, and shown RED, once CHG80 is on main, and the DO starts only then. PLAN, DO (the workflow source and the Cases), ACT, promotion; the WIRE of the changed `kaal-publishing.yml` is separate and needs the Owner's own go on the exact PR.

## Amendment 1 - the DO's exact reading, and the records it restates by name

The Owner approved this PLAN (#5362) and CHG80 is on main (#5369, SYNC #5370). Item 4 of "To" requires the DO's restatements to be named before the DO changes them. This amendment names them and fixes where the workflow reads. It adds no authority: no WIRE, tag, staging or publication, and the absent-receipt FAIL, the HOSTS rc.2 HOLD and every CHG80 verdict other than the one named stay.

### Where the confirm job reads (workflow `kaal-publishing.yml`, block `registry-judge`)

1. The step "Confirm the registry against the Ship receipt, the authorization and the staging run" receives `PROVENANCE_OBSERVATION: ${{ steps.stagerun.outputs.observation }}`: the very file the relation block judges, written by HOSTS' `observeProvenance` with Engineering's pinned verifier. The `.identities.provenance` read from `npm view ... dist-tags` is deleted. The dist-tags read stays for `latest` and the dist-tag agreement, which are not changed.
2. No observation (file absent, unreadable, or `outcome` not PASS) keeps the finding as UNKNOWN with `unobserved ["provenance"]`: "the HOSTS provenance observation is missing or unreadable". Authenticity, binding, both attestations and the dispatch commit stay judged only by the relation block (not duplicated, not weakened); a FAIL or UNKNOWN there still ends the job FAIL or UNKNOWN through the overall outcome.
3. With a PASS observation, the job compares the repository the verified SLSA attestation names (`publisher.repository`) with `https://github.com/<publishing.json github.repository>`: another repository is FAIL ("the verified provenance names another repository"); an observation naming no repository is UNKNOWN, never PASS.
4. The workflow comparison stays PACKAGES' (the declared publisher's workflow against the verified one, in `confirm-with-verifier`); the workflow's own literal `kaal-publishing.yml` comparison over the removed read is dropped, not weakened, and TC797 shows a verified provenance naming another workflow ends FAIL. The commit comparison stays the relation block's.
5. `identities.provenance` in `confirm.json` becomes `{repository, workflow, commit}` taken from the verified observation, or null.

### Cases this amendment names (so the DO may write them)

- **TC797**, as the PLAN named it, and in addition: a verified provenance naming another workflow ends FAIL. Four assertions, each RED before the DO and shown RED against a deliberately broken copy: another repository FAIL; another workflow FAIL; no readable observation UNKNOWN; the correct publication PASS.
- No other new Case. TC795 and TC796 are as written.

### Records restated by name (never silently)

- **CHG80 TC794, test "GAP2 positive, leg B (finding 1)"** (`CHG80/gaps/GAP2-the-controlled-cases-run-end-to-end.case.test.ts`): it asserts today `[relation, packages, verdict]` = `[PASS, PASS, UNKNOWN]` and the stopgap reason text. It becomes `[PASS, PASS, PASS]`, no finding, no stopgap text.
- **CHG80 fixture `demonstrate()`, record P-B** (`CHG80/gaps/demonstration.fixture.ts`): expected `UNKNOWN` becomes `PASS`. Its report text for finding 1 is rewritten to say: observed UNKNOWN at CHG80; reconciled by CHG81 (kept as history, not deleted).
- **CHG80 report `engineering/14-operations/provenance-demonstration.md`**, regenerated by `demonstrate-provenance.mjs`: rows P-B (PASS), R5 and S2 (their FAIL verdicts stay; the reason text loses the stopgap clause). TC794's report-equality test and TC793 are re-run on it.
- **CHG37 TC614, first test** ("a consistent publication is inconclusive"): its scenario has no verified observation, so it is expected to stay UNKNOWN unchanged and shown GREEN. If it is not, the DO stops and amends this PLAN rather than restating it.
- Every other CHG80 verdict (R1 to R4, R6, U1 to U6, S1, S2 and P-A) is unchanged; TC796 guards them.

### Evidence the DO owes

TC795 and TC797 RED before the change and GREEN after; each shown RED against a broken copy of the workflow (the dist-tags read reinstated; the repository comparison removed; an absent observation passed); the same Case file set at baseline and final, reasons compared, failed, skipped and unexecuted counted separately.

## Amendment 2 - CHG30 GAP2 also pins the retired read: five tests named, restated only in how provenance is supplied

Found by the DO's full run (the same 74 Case files at the collector head and with the change): `engineering/.kaal/02-changes/CHG30/gaps/GAP2-confirm-knows-a-first-publication.case.test.ts` runs only the `registry-judge` block against a fake `npm`, and supplies the provenance through the fake `npm view` answer (`identities.provenance`, the retired read). Amendment 1 named TC614 and CHG80's records but not this file; my pre-DO search for the old text did not look for the field name. Five of its twelve tests turn red when the read is retired: 1 (declared first publication), 4 (ordinary release), 5 (confirm.json), 7 (Confirm through packages-tool.sh) and 11 (provenance compared). Nothing was edited in that file; the DO waits for this amendment for it.

### What changes, by name

- **Tests 1, 4, 5 and 7: the harness only.** `judge()` supplies the default provenance as the HOSTS observation file the job now reads (`PROVENANCE_OBSERVATION`, a PASS observation with one authentic SLSA attestation naming repository `https://github.com/Kai-Hacks-AI/KAAL`, path `.github/workflows/kaal-publishing.yml`, and the dispatch commit) instead of `identities` in the `npm view` answer. `identities: null` means no observation file. No assertion of those four tests changes.
- **Test 11 ("provenance is compared where the registry states it, and is UNKNOWN, never PASS, where it does not"):** restated over the observation file, with the same three outcomes at the job: a provenance that agrees PASSes; **another repository is FAIL**; **no observation is UNKNOWN and names the provenance**. Its two other sub-assertions, **another workflow** and **another commit** FAIL at the job, are not kept at the job: the job no longer repeats what is judged elsewhere, as the PLAN says ("dropped, not weakened"). They are replaced, not deleted: the workflow by TC797 test 3 (another workflow is FAIL by PACKAGES' Confirm, through the real steps) and the commit by CHG80's R3 (a dispatch commit that differs from the one the attestation names is FAIL by the relation block), which TC796 guards. The test's title is updated to say so.
- Nothing else in the file changes, and no Case outside the five tests is touched.

### Order

This amendment merges, then the DO restates those five tests in the same DO PR, shows each of the five RED against the retired read and GREEN after, and reports the full Case set at baseline and final with the failure reasons compared. At baseline (collector head, 74 files, 539 tests): 534 pass, 5 fail, 0 skipped. The five failures there are TC795 (the RED this Change is for), CHG37 TC614's three tests (red at baseline for another reason: the harness of CHG37 GAP1 lacks `REPO` and `GITHUB_WORKSPACE`, so amendment 1's expectation that TC614's first test is GREEN was wrong; it stays red for that same reason before and after, is not restated here, and is reported as a finding) and CHG46 GAP2 (`EISDIR`).
