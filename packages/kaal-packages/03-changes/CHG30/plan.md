# PLAN - CHG30, Confirm compares a descriptive publisher declaration by correspondence

## Intent

Engineering CHG37 (#4697) has BLK2 on PACKAGES Confirm, STOP 1 for publishing: the rc.1 authorization declares the trusted publisher descriptively (GitHub Actions, the repository, `kaal-publishing.yml`), and the registry states it as opaque identifiers ({id, oidcConfigId}) plus `_npmUser` GitHub Actions. Confirm compares by equality (`ship.ts`), so it can only FAIL. The CPO recommends keeping the authorization descriptive. This is that narrow need only: no wider PACKAGES restart, no change to Pick, Pack, Ship or any other Confirm check.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-descriptive-publisher-correspondence.md) | `trustedPublisher` declared and shown are compared by equality, so a descriptive declaration always FAILs. | Compared part by part (REQ29): agree, contradict (FAIL), or not stated by any observation (UNKNOWN, named). Declared identifiers compare equal. |

Change Case: [TC74](gaps/GAP1-descriptive-publisher-correspondence.case.test.ts), RED until the DO: the complete positive scenario (PASS only when every declared part is established by independent evidence bound to the artifact), a provenance of another artifact (FAIL), contradictions (FAIL) and missing evidence (UNKNOWN, named). Requirement [REQ29](../../11-requirements/req29.md).

Permanent Case: the DO promotes the scenarios of TC74 to an enduring Case that verifies REQ29 (as CHG25 did for REQ21), registered on the requirement's row in `requirements.md`; TC74 dies with the Change.

## What can and cannot be established (stated limit)

The registry's own record of the publisher is only {id, oidcConfigId}. It does not say which repository or workflow they stand for, and that mapping is not public. So by correspondence:

- The **provider** can be compared: `_npmUser` states GitHub Actions. How npmjs words that is HOSTS' knowledge (BLK1), not PACKAGES'.
- The **repository** and **workflow** can be compared only against an observation that states them, such as the content of the provenance. Until HOSTS can observe it (BLK1; the same ground as Engineering CHG37 BLK1), they stay UNKNOWN and are named. An rc.1 Confirm therefore ends UNKNOWN until then, not FAIL, and not PASS: the declaration is never proof, and an unobservable part is never reported as agreement.
- **Binding to the artifact.** Matching descriptive fields alone are insufficient (Owner, 12-10). PASS needs HOSTS evidence that independently establishes the publisher and binds the provenance to the published artifact: the digest the provenance names is the digest of the artifact the receipt records. Provenance that names another digest is FAIL; provenance that cannot be observed is UNKNOWN.
- **Identifiers** the authorization chooses to add (`id`, `oidcConfigId`) are compared for equality.

If the Owner prefers to keep the authorization to the registry's own identifiers instead, no PACKAGES change is needed: that is the equality that exists today. This PLAN follows the CPO recommendation, and the Owner agrees (12-10): the authorization stays descriptive, and registry identifiers may supplement it.

## Amendment 1 - the mechanism, per the Owner's GO on BLK2 (12-10)

Owner: the authorization expresses intent and stays descriptive; PACKAGES Confirm establishes whether the registry evidence satisfies it, deterministically and auditably, not by interpreting descriptive text; PASS is established correspondence, FAIL is contradicting evidence, UNKNOWN is a correspondence that cannot be established. PACKAGES owns the comparison, HOSTS provides generic observations, and other publishing targets must stay possible. The mechanism is left to the CTO; this is it:

- **Evidence.** HOSTS `observeProvenance` (HOSTS CHG26): per attestation the publisher as stated (`repository`, workflow `path`, `ref`, `builder`), whether the subject digest equals the artifact's (`bound`), and whether authenticity is established (`authentic`). PACKAGES adds no npmjs or Sigstore knowledge. The HOSTS rc.1 Confirm that ended FAIL because repository, workflow and commit could not be compared is the case this serves.
- **The provider is established from observed evidence, never from the declaration.** The evidence is what HOSTS observes: who published the version (`_npmUser`) and the builder the provenance states (`builder`). The table maps that observed evidence to a provider (for `github-actions`: `_npmUser` GitHub Actions and a builder under `https://github.com/actions/runner`). The declared `provider` is then compared with the provider the evidence establishes: they agree, the evidence names another provider (FAIL), or the evidence is missing or names none the table knows (UNKNOWN). The declaration never selects the table entry; the established provider does.
- **Correspondence table.** One small table in PACKAGES, keyed by the established provider, says which observed field each declared part is compared with. For `github-actions`: `repository` with the observed repository, `workflow` with the observed workflow path (the declared file name is the last segment of `.github/workflows/<file>`), `ref` with the observed ref where the authorization declares one. Parts the table does not know, or a part HOSTS does not report (a declared commit today), are UNKNOWN and named. Matching repository and workflow never make up for provider evidence that contradicts (FAIL) or is missing (UNKNOWN). Another publishing target is another table entry; the authorization, HOSTS and the rest of Confirm do not change. No manifest key or convention is added: the declaration fields are the ones the rc.1 authorization already uses.
- **Result.** The Confirm result lists every compared part with the declared value, the observed value and the verdict (`detail.publisher`), so the comparison can be audited. PASS needs every declared part to agree, the provenance `bound` and `authentic`. A contradicting part, or a provenance bound to another digest, is FAIL. Anything not established is UNKNOWN.
- **Cases.** TC74 reads the observation in HOSTS' own shape and adds: authenticity not established is UNKNOWN even when every part agrees; a matching repository and workflow with provider evidence that contradicts is FAIL, and with provider evidence that is missing or unknown to the table is UNKNOWN; and the result lists each part with the evidence the provider was established from. The permanent Case promoted in the DO covers the same.

## Amendment 2 - the verifier comes from the caller (Owner GO on B, 12-10)

HOSTS `observeProvenance` ships no verifier and no cryptography; `authentic` is true only when the caller injects a `verifier`. The Owner decides: Engineering injects it. HOSTS observes provenance and exposes the verification interface; PACKAGES establishes the correspondence and derives the verdict; Engineering composes the capabilities with a trusted verifier. Authenticity stays mandatory for PASS. PACKAGES gains no Sigstore knowledge and no dependency on one, and HOSTS keeps its zero runtime dependencies.

- **Interface.** The library entry `confirm(receipt, args, { verifier })` takes an optional `verifier` of HOSTS' own type (`ProvenanceVerifier`) and passes it to `observeProvenance` unchanged, like the `npm` it already takes for Ship. PACKAGES never inspects, wraps or supplies one.
- **No verifier, or one that cannot run: UNKNOWN**, even when every declared part agrees and the provenance is bound. **A verifier that rejects the attestation is FAIL**: HOSTS reports a rejected or altered attestation as a failure (`provenance-not-authentic`), and PACKAGES keeps that reading, because evidence that is not authentic contradicts the declaration (Amendment 3, to match HOSTS' own semantics; Amendment 2 said UNKNOWN). The command line takes no verifier (a function cannot be passed on a command line, and no option or convention is invented for it), so the command-line Confirm cannot reach PASS on a provenance-bearing publisher. Engineering reaches PASS by calling the library entry from its composition. Which means the verifier is part of that composition.
- **The verifier is an explicit, versioned dependency of the composition**, not something the workflow environment happens to provide. That is Engineering's to meet: BLK2.
- **Cases.** TC74 injects a stand-in verifier to test the property (the verdict is built from what the injected verifier returns), not Sigstore. It covers PASS with a verifier that verifies, UNKNOWN with none, FAIL with one that rejects, and the existing provider, binding and listing cases. The permanent Case covers the same.

## Amendment 4 - authenticity and artifact binding are mandatory for every trusted-publisher declaration (CPO finding on #4819)

Whatever a declared `trustedPublisher` names (a provider only, identifiers only, parts of a description, or nothing at all), PASS needs provenance that HOSTS observes, that is bound to the published artifact and that a verifier supplied by the caller has established. Unavailable evidence (no provenance stated, none observable, no verifier, a verifier that cannot run) is UNKNOWN, a rejection is FAIL, and provenance bound to another artifact is FAIL. A declaration that is not a description (a string, an array) is UNKNOWN. An authorization that declares no `trustedPublisher` is unchanged, and so is the manual first publication of CHG28 (it declares the user, not a trusted publisher): those semantics are kept separate.

- **Consequence for CHG28's TC68.** Its scenario that declares `{id, oidcConfigId}` and expects PASS from identifiers alone now ends UNKNOWN, because nothing establishes the publisher authentically; its FAIL scenarios and the UNKNOWN for a declared identity that is not shown are unchanged. The PASS that TC68 asserted for a trusted publisher moves to TC74 and the permanent Case, which serve authentic provenance. TC68 changes that one expectation and nothing else.
- **Regression Case.** TC74 (and the permanent Case) run every declaration shape (provider only, identifiers only, empty, complete) against every evidence shape (no provenance, provenance of another artifact, no verifier, a rejecting verifier) and assert that none of them is PASS: unavailable is UNKNOWN, rejection and another artifact are FAIL. A declaration with authentic bound provenance (here identifiers only, which the registry states) is the one PASS control.

## Does not break current plans

Only the `trustedPublisher` comparison in Confirm changes (Amendment 4 names the one CHG28 expectation that follows). CHG26, CHG27 and CHG29 are untouched. The Ship and Pack receipts, the lifecycle rules of CHG28 and the `npmUser` and `approver` comparisons keep their behaviour and Cases. No WIRE, permission, ruleset or publication is part of this Change.

## Needs

- [BLK1](blocks/BLK1-hosts-states-the-publisher-descriptively.md): HOSTS states the publisher descriptively. The DO waits for it on main.
- [BLK2](blocks/BLK2-engineering-injects-a-versioned-verifier.md): Engineering injects a verifier that is a versioned dependency of its composition. Without it a real Confirm ends UNKNOWN; it gates a real PASS and not this Change's own Cases, which use a stand-in.
