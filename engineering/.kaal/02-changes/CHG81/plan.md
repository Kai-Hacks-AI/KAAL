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
