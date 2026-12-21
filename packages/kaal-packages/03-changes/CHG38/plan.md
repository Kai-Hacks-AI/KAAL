# PLAN - CHG38, a staged release declares the publisher identity it expects, and Confirm never passes without comparing it

## Intent

This Change is step 2 of the CPO's order for the remaining HOSTS rc.2 prerequisites (#5226, 2026-12-21):
1. PACKAGES re-bundles HOSTS (CHG37, done: #5300, `e08fa5a2`).
2. **Mandatory repository and workflow identity.**
3. The publication gate and a controlled demonstration.
4. The Owner's acceptance and release authorization.
5. HOSTS is published.
6. GUIDES CHG30.

Engineering CHG43 recorded the gap and left it to the owners of the authorization's shape. Nothing requires the authorization to declare the repository and the workflow, and `correspond` compares only the parts that are declared. So a staged release can be confirmed, PASS, with authentic provenance bound to the artifact, while nobody has compared which repository and workflow published it.

The shape of `trustedPublisher` is PACKAGES' (`shipping-npmjs.md`), and so is its comparison (REQ29, `publisher.ts`). This Change makes the declaration mandatory where PACKAGES can enforce it:
- **Ship**, before npm is asked;
- **Confirm**, which never PASSes without comparing it.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-ship-stages-without-a-declared-publisher-identity.md) | Ship to a registry never reads `trustedPublisher`. It stages under an authorization that names no repository, workflow or ref, or names a provider the correspondence table does not know. | Before npm is asked, Ship refuses with FAIL unless `trustedPublisher` declares `provider` (a table entry), `repository`, `workflow` and `ref` as non-empty text. The refusal names each part. A local delivery is unchanged. |
| [GAP2](gaps/GAP2-confirm-passes-without-comparing-the-publisher-identity.md) | Confirm of a Ship receipt PASSes with authentic bound provenance when the authorization declares a provider only, or no trusted publisher at all. | For a Ship receipt, each of the four parts that is not declared is UNKNOWN and named, so there is no PASS without all four. Declared parts are compared as REQ29 states. A manual first publication (Pack receipt) is unchanged. |

**Requirement.** A new requirement, [REQ37](../../11-requirements/req37.md), is added in this PLAN and indexed in `requirements.md` without a test. Both gaps target it. REQ29 is unchanged: it still governs how each declared part is compared. REQ37 says which parts a staged release must declare, and that leaving one out is never PASS.

**Change Cases.** Both are RED on the collector today, and both die with the Change.
- [TC95](gaps/GAP1-ship-stages-without-a-declared-publisher-identity.case.test.ts) stages through Ship's library entry with npm as a recording double, so "before npm is asked" is observed. A complete declaration stages. Ten other authorizations must be refused with FAIL, npm must not be asked, and the refusal must name the part. The ten:
  - no `trustedPublisher`, or one that is not an object;
  - npmjs identifiers only;
  - each of the four parts missing;
  - an empty repository;
  - a workflow that is not text;
  - the provider spelled as in the rc.1 authorization (`"GitHub Actions"`).
- [TC96](gaps/GAP2-confirm-passes-without-comparing-the-publisher-identity.case.test.ts) stages once under a complete declaration to get a real Ship receipt. Then it confirms under other declarations, with the receipt naming each by its digest, as a receipt written before REQ37 would. The registry double serves a bound SLSA provenance, and the verifier is a stand-in, as in T16.
  - The complete declaration is PASS, and another repository, workflow or ref is FAIL. These are the controls, GREEN today.
  - No trusted publisher, a provider only, no workflow and no ref, and no ref alone must each be UNKNOWN. Every undeclared part must be listed UNKNOWN in `detail.publisher` and named in the report.

The DO promotes their scenarios to an enduring Case, T24, that verifies REQ37 and is registered on its row.

## Decisions for review

- **D1, the four parts.** The CPO's step names the repository and the workflow. The PLAN also mandates `ref`, as my #5226 proposal did, because the provenance states it and the publishing workflow runs only on `main`. It also mandates `provider`, because the workflow comparison is the provider's table entry: without a provider, a declared workflow is never established. If you want `ref` left optional, TC95 and TC96 lose its rows and nothing else changes.
- **D2, staged releases only.** The mandate covers a delivery to a registry (Ship) and Confirm of a Ship receipt. A manual first publication, confirmed from its Pack receipt, stays under REQ29 alone, and so does T16, which confirms through that path. A first publication made by hand has no workflow run to name. Its Confirm already marks it as the Owner's declaration and claims no staging.
- **D3, the provider spelling.** The rc.1 authorization declares `"provider": "GitHub Actions"`. The correspondence table's entry is `github-actions`, and `correspond` reads `"GitHub Actions"` as a provider that the observations contradict (FAIL). This Change makes Ship refuse such a provider before staging, so the error is found before publication, not after it. The rc.2 authorization, which is the Owner's and Engineering's, will need `github-actions`. No alias is added, because REQ29 interprets no free text.

## Consumers and what does not change

- **Engineering's publishing workflow** passes the authorization to Ship (stage mode) and to `confirm-with-verifier` (Confirm). It gets the new refusal and the new UNKNOWNs through PACKAGES with no change of its own, so no WIRE. Its own STOPGAP comparison in Confirm, against `publishing.json` and `kaal-publishing.yml`, stays as it is.
- **The values are declared, not chosen here.** PACKAGES checks that the authorization names a publisher and that the provenance corresponds to it. Whether that publisher is the right one is the Owner's authorization (and npm's trusted-publisher configuration), not PACKAGES'. Comparing the declaration with Engineering's `publishing.json` before staging would be an Engineering guard. It is not part of this Change, and I raise it as an open question below.
- **Unchanged:** Pick, Pack, the HOSTS bundle (CHG37), `observeProvenance`, the verifier (Engineering CHG43), the tag check (REQ36) and the held Ship tag gate (CHG35 GAP1). No version changes.

## What the DO does

1. `publisher.ts` gains the list of expected parts and one check: which parts of a declaration are missing, are not text, or name a provider outside the table. Ship and Confirm both use it, so the rule exists once.
2. Ship refuses with FAIL, for a registry delivery, before the policy and the protection evidence are read and before npm is asked.
3. Confirm of a Ship receipt treats an absent `trustedPublisher` as an empty declaration, so the provenance is still observed and compared. It adds an UNKNOWN part for each of the four that is not declared.
4. The Skill's reference `shipping-npmjs.md` states the mandatory declaration and the provider key `github-actions`.
5. T24 is added, verifying REQ37, and its row is registered.
6. Existing Cases that stage on a registry under an authorization without the declaration get the complete declaration in their fixtures: CHG28 TC68, TC69 and TC70, and CHG35 GAP1. Their intent is kept, and the ripple is listed below.

**Evidence at the DO:**
- TC95 and TC96 GREEN;
- the regression below back to the collector's results: 172/176 with exactly CHG35 GAP1's four RED, each for its own reason, and Engineering 317/325;
- one mutation per rule caught: the refusal removed, a part dropped from the list, the provider check removed, and the Confirm UNKNOWN removed.

## Evidence for this PLAN (Linux, Node 24.24.0, PACKAGES installed)

- **RED on the collector `e08fa5a2`:** TC95 1/2 and TC96 1/2. The controls pass. The gap tests fail because Ship stages with no `trustedPublisher` (PASS where FAIL is expected), and Confirm answers "confirmed" with no trusted publisher declared.
- **A throwaway DO**, the three code changes above in about 20 lines, turns TC95 and TC96 GREEN, 4/4. It was compared with the collector and then discarded:

| Run | Collector | Throwaway DO |
|---|---|---|
| PACKAGES, every Case except CHG38 (176) | 172 pass, 4 fail (CHG35 GAP1, tests 86–89) | 163 pass, 13 fail |
| Engineering, the 44 Case files that read `kaal-publishing.yml`, `packages-tool.sh` or `kaal-packages` (325) | 317 pass, 8 fail | 317 pass, the same 8 fail |

**The ripple is PACKAGES CHG28's Ship Cases, and nothing in Engineering.**
- **10 tests turn RED:** TC68 (CHG28 GAP1) 2, TC69 (GAP2) 3 and TC70 (GAP3) 5. Each one stages on a registry under an authorization without the declaration, so Ship now refuses before their assertions. The DO adds the complete declaration to their authorization fixtures. Their intent stays the same: the identities, the gates, npm's answer and the receipt.
- **One test turns GREEN for the wrong reason.** CHG35 GAP1 test 86 ("Ship refuses without a repository to read the release tag from, before npm is asked") passes only because Ship now refuses the missing declaration first. The held Ship tag gate does not exist yet. The DO also gives CHG35 GAP1's fixtures the complete declaration, so all four of its tests stay RED for their own reason until CHG35 delivers the gate. A Case that passes because a different gate refused is a masked result, not a delivery.
- **The 8 Engineering failures are on the collector before the change** and are unchanged by it. The PR names them. This Change does not touch them.

## Needs

None for this Change. HOSTS CHG28 is bundled (CHG37), and the verifier exists (Engineering CHG43).

## Open question for the CPO (not in this Change)

Should Engineering's stage guard also refuse an authorization whose declared repository and workflow differ from `publishing.json` and the running workflow? PACKAGES can enforce that a publisher is declared and that the provenance corresponds to it. Only Engineering knows which repository and workflow are its own. Today a wrong declaration would be staged and then found by Confirm, as a FAIL after publication. That guard would be an Engineering Change with a WIRE.

## Scope

PLAN only, with no DO before review. No tag, candidate, staging or publication, and no WIRE, ruleset or permission change. No version change of PACKAGES or HOSTS. The HOSTS rc.2 HOLD and GUIDES CHG30 BLK1 are unchanged.
