---
id: CHG43
guid: c838d199-f6f6-4c81-8f7b-07edbbc2a2a3
---

# PLAN - Engineering supplies the provenance verifier PACKAGES Confirm needs

## Change

PACKAGES Confirm can only end PASS when provenance is observed, bound to the artifact, **and established as authentic by a verifier the caller injects** (PACKAGES CHG30 Amendment 2, Owner decision B, 12-10). PACKAGES CHG30 states the need as BLK2 on its consumer: *the consumer that composes Confirm supplies a provenance verifier that is an explicit, versioned dependency of the composition, and calls the Confirm library entry with it.* Engineering is that consumer. Today the publishing workflow calls the command line, which takes no verifier, so a real Confirm ends UNKNOWN (rc.1 Confirm run 48628343733 ended FAIL on the provenance not being comparable; the next step is a verifier).

## From

`kaal-publishing.yml` runs Confirm through `packages-tool.sh` on the command line. No verifier exists anywhere in Engineering's composition; nothing is pinned.

## To

1. **A pinned dependency, Engineering's own.** `engineering/.kaal/wiring/verifier/` holds a private `package.json` with exactly one dependency, `sigstore`, at an exact version (no range), and its `package-lock.json` with integrity hashes. It is not under `packages/` (Engineering is a mode, not a package), and not a dependency of HOSTS or PACKAGES, which stay free of Sigstore. It is installed with `npm ci --ignore-scripts`, so what runs is what the lockfile states. Location recommended by Engineering; the alternative (the repository root manifest) would put a verifier in every install.
2. **A verifier that follows HOSTS' contract** (`ProvenanceVerifier`: `bundle => { verified, statement }`) in `engineering/.kaal/wiring/verifier/verifier.mjs`. It verifies the Sigstore bundle with `sigstore.verify`, requiring the GitHub Actions OIDC issuer (`https://token.actions.githubusercontent.com`), and returns `{ verified: true, statement }` with the statement decoded from the bundle's own DSSE payload (HOSTS requires it to equal the one it parsed). **A signature or certificate that does not verify returns `{ verified: false }`** (HOSTS: FAIL, evidence that is not authentic contradicts the declaration). **Anything that prevents a judgement throws** (the trust root cannot be reached, an unexpected error; only the Sigstore library's own verification failures mean "does not verify", every other error is "could not judge"), which HOSTS reads as "could not run": UNKNOWN. A verifier never returns `verified: true` on doubt. Which publisher is acceptable is not decided here: PACKAGES compares the statement with the authorization.
3. **A composition entry** `engineering/.kaal/wiring/workflows/confirm-with-verifier.mjs` that calls PACKAGES' Confirm library entry `confirm(receipt, args, { verifier })` with that verifier, from the built command of the Pick output (CHG29's rule: a workflow runs the built output, never source), and prints the one result line the workflow already reads. Without the install of item 1 it ends UNKNOWN, never PASS.
4. **The workflow source** `kaal-publishing.yml` (under `engineering/.kaal/wiring/workflows/`) is changed to install the verifier (`npm ci --ignore-scripts --prefix engineering/.kaal/wiring/verifier`) and call the entry in the confirm job. **Its WIRE to `.github/workflows/` is separate and needs the Owner's go; this Change delivers nothing to `.github/`, to npmjs or to any trusted-publisher configuration.** Publication is not part of this Change and needs the Owner's own go for the exact artifact; it is gated by the release-specific dependencies (PACKAGES Confirm able to PASS with this verifier, and the eval gates of the GUIDES standard), not by a blanket freeze.

## Because

The Owner decided the verifier is supplied by the composition as an explicit, versioned dependency, so that authenticity is evidence and not an assumption about the workflow environment. Pinning exactly and installing from a lockfile makes the dependency auditable; mapping "does not verify" to FAIL and "cannot judge" to UNKNOWN keeps UNKNOWN distinct from FAIL and never lets doubt become PASS. Confirm still cannot PASS before PACKAGES' correspondence and a real attestation: this Change makes a PASS possible, it does not make one.

## Test Cases

[TC628](gaps/GAP1-confirm-has-a-pinned-verifier.case.test.ts) verifies [GAP1](gaps/GAP1-confirm-has-a-pinned-verifier.md). RED today: no manifest, no verifier, no entry. It checks that the manifest is private with `sigstore` pinned exactly and the lockfile carries its integrity; that the verifier module exports a function that returns `verified: false` for something that is not a valid Sigstore bundle and for a bundle whose payload was altered, and **throws** (does not return) when no judgement is possible (an unreachable trust root). That is a deterministic scenario, not a network one: the module also exports `createProvenanceVerifier(verifyBundle)`, which takes the Sigstore call as a parameter, and the Case injects a call that fails as an unreachable trust root does (it must throw, never return, so HOSTS reads UNKNOWN) and a call that fails as a rejected signature does (it must return `verified: false`, so HOSTS reads FAIL), proving the two stay distinct; that a real recorded npm provenance bundle verifies and returns exactly the statement it carries; and that the entry hands the verifier to PACKAGES' Confirm library entry and that the workflow source installs from the lockfile. The real-bundle Case needs the public Sigstore trust root; where it is unreachable the Case fails (UNKNOWN is never accepted as a pass), it is not skipped.

## Out of scope

The WIRE (Owner's go), publication of any kind, trusted-publisher configuration, any change to PACKAGES or HOSTS, PACKAGES' correspondence comparison, and a verifier for any attestation other than npm's Sigstore provenance.

## Amendment 1 - CPO direction and decisions on #5288 (2026-12-20)

**Why.** This PLAN dates from 12-10, and four things have moved since then:
1. **Paths.** The workflow source now lives at `engineering/13-source/github/workflows/`, and its scripts are in `engineering/13-source/github/scripts/`. Their live copies are under `.github/`.
2. **Two consumers.** Engineering CHG62 added a second caller of HOSTS `observeProvenance`, the relation step in Confirm. It runs without a verifier, so its verdict is UNKNOWN by construction.
3. **Two kinds of attestation.** npm records two attestations with different signers. "Require the GitHub Actions issuer" would reject npm's publish attestation, which is signed with a registry key and carries no certificate.
4. **Trust.** `sigstore` fetches its trust root through TUF at run time.

The CPO directed:
- one verifier for two consumers, with no verification logic duplicated between PACKAGES and HOSTS;
- the SLSA provenance kept distinct from the npm publish attestation;
- pinned, versioned trust material, with a refresh and expiry policy;
- missing, expired or untrusted evidence never PASS;
- authenticity kept separate from artifact identity and commit correspondence;
- an owner named for the verification and for the trust material.

The CPO then decided D1 to D4.

This amendment supersedes items 1 to 4 of **To**, and the **Test Cases** section, where they differ. **Change**, **Because** and the Owner's decision B are unchanged.

### Decisions

| | Decision (CPO, 2026-12-20) |
|---|---|
| D1, ownership | Engineering owns the verifier and the upkeep of its trust material: one verifier, two consumers |
| D2, expiry | At most 90 days, with a refresh due once 30 days remain. An earlier authoritative expiry is never overridden |
| D3, attestations | Both of npm's attestations are required, each authenticated independently and bound to the exact artifact |
| D4, location | Engineering's workflow scripts, deployed through a WIRE. A trust refresh is also a controlled delivery |

| Concern | Owner | What the others hold |
|---|---|---|
| The `ProvenanceVerifier` contract, and applying it to the bundle it parsed | HOSTS (CHG26, unchanged) | No cryptography |
| Passing a verifier to `observeProvenance` | PACKAGES (`confirm(receipt, args, { verifier })`, unchanged) | No cryptography |
| The verifier | Engineering | The only production code that imports `@sigstore/*` |
| The trust material: its snapshot, refresh and expiry | Engineering | Refreshed by a reviewed Change and a WIRE, never at run time |

HOSTS' `11-requirements/fixtures-provenance/sigstore-verifier.ts` remains HOSTS' test evidence of its own contract (a development dependency). Engineering never imports it. Nothing here changes HOSTS or PACKAGES or needs a release of either.

### To (amended)

1. **The pinned dependency** ([GAP1](gaps/GAP1-confirm-has-a-pinned-verifier.md)).
   - `engineering/13-source/github/scripts/provenance/` holds a private `package.json` whose dependencies are exactly `@sigstore/verify`, `@sigstore/bundle`, `@sigstore/protobuf-specs` and `@kaihacksai/kaal-foundation`, each at an exact version, with its `package-lock.json`.
   - Nothing that fetches a trust root (`sigstore`, `@sigstore/tuf`, `tuf-js`) is installed, directly or transitively.
   - The Confirm job installs it once: `npm ci --ignore-scripts --prefix .github/scripts/provenance`.
2. **The trust material** ([GAP2](gaps/GAP2-trust-material-is-pinned-and-expires.md)) sits in `trust/`: `trusted-root.json` (the Sigstore public-good trusted root), `npm-keys.json` (npm's registry keys) and `manifest.json`.
   - **The manifest records:**
     - `version`;
     - `retrieved`;
     - `expires`;
     - `maxAgeDays: 90`;
     - `refreshDueDays: 30`;
     - `authoritativeExpiries`, the expiries of the TUF metadata the material was read under;
     - for each file (the two pinned files and every acquisition evidence file), its source address and its SHA-256, computed with Foundation.
   - **Expiry.** `expires` is the earliest of retrieval plus 90 days and every authoritative expiry (D2). The authoritative expiries are those of the metadata that signs the material: the root, `targets.json` (which signs `trusted_root.json`) and the delegated `registry.npmjs.org` role (which signs npm's keys). The timestamp and snapshot expiries certify only that the repository state was current, so they must have held when the material was acquired; they do not bound how long the signed material stays valid. **The CPO may decide otherwise:** the timestamp expires within days, so making it authoritative would end every snapshot within a week.
   - **Refusals.** The verifier refuses to judge (throws, so UNKNOWN) in each of these cases:
     - before `retrieved` (review of #5290): a manifest dated in the future cannot extend the approved window, and `status` reads UNKNOWN;
     - from `expires` on;
     - when a file is missing or does not match its digest;
     - when the manifest claims more than 90 days, or a later expiry than an authoritative one, or records none.
   - **Key windows.** A key's own `validFor` is judged against the time of the signature, never against today.
   - **Status.** `node verifier.mjs status` prints the version, the days remaining, `refreshDue` and `expired`. It needs no install and always exits 0. The prepare and Confirm jobs write it to the run summary as information.
   - **Authenticated acquisition (review of #5290).** A manifest of declared digests and dates proves nothing about how the material was obtained, so the acquisition evidence is kept with the snapshot, pinned by the manifest, for the first acquisition and for every refresh. `trust/acquisition/` holds:
     - every TUF metadata file used: the bootstrap root and each newer root, `timestamp.json`, the snapshot, `targets.json` and the delegated `registry.npmjs.org` role;
     - `acquisition.json`: the repository (`https://tuf-repo-cdn.sigstore.dev`), the acquisition time (equal to `retrieved`), the bootstrap root (its source and SHA-256), every metadata version used, and the timestamp and snapshot expiries.

     npm's keys are acquired the way the npm CLI acquires them: as the target `registry.npmjs.org/keys.json` of the Sigstore TUF repository, signed by its delegated npm role. The trusted root is the target `trusted_root.json`, signed by `targets`.
   - **The offline check** (`trust-check.mjs`, `node:crypto` and Foundation only, no network) replays the TUF verification and fails unless all of these hold:
     - the first root is the recorded bootstrap, and is signed by a threshold of its own root keys;
     - each newer root follows by version and is signed by a threshold of the previous root's keys and of its own;
     - timestamp, snapshot and targets are each signed by a threshold of their keys in the final root, and the delegated npm role by a threshold of its delegated keys;
     - the timestamp names the snapshot, and the snapshot names the targets and npm-role versions;
     - every one of them was unexpired at the acquisition time;
     - the SHA-256 and length that TUF signed for each target are those of the pinned file;
     - the manifest's authoritative expiries are exactly the signed expiries, and its expiry is the earliest of those and retrieval plus 90 days;
     - every evidence file is pinned by the manifest with its digest.

     Missing evidence is not PASS.
   - **Acquisition tool.** `acquire.mjs` fetches, from the bootstrap root on, at refresh time only. It records the evidence, writes the material and the manifest, and keeps nothing the check does not PASS. No workflow runs it, and the verifier imports neither it nor the check: **there is no run-time trust fetcher.**
   - **Durable check.** The DO adds a Case beside the verifier, `provenance/trust.case.test.ts`, that runs the check, so CI judges every refresh. It does not depend on today's date, so expiry never turns `main` red.
   - **Review boundary.**
     - *Mechanical, in CI:* everything the check verifies.
     - *The CPO's review of the refresh Change:*
       - the bootstrap root: for the first acquisition, the root shipped in `seeds.json` of `@sigstore/tuf` at a stated version, with that tarball's npm integrity; for a refresh, the final root of the previously approved snapshot;
       - any root rotation in the chain, that is, new root keys;
       - the changes to the trusted root (authorities, logs) and to npm's keys;
       - that the acquisition time is the actual one. The signed timestamp, which expires within days, bounds it from above.
     - *The Owner:* the WIRE that delivers it.
   - **Refresh.** A refresh is due once 30 days or fewer remain, on an announced key rotation or revocation, or when a run ends UNKNOWN on a key, authority or log the snapshot lacks. Each refresh is an Engineering Change: `acquire.mjs` is run from the previously approved root, and the evidence is reviewed by the CPO within the boundary above and WIREd with the Owner's go (D4).
3. **The verifier** (`verifier.mjs`, [GAP3](gaps/GAP3-two-attestations-two-rules.md)) follows HOSTS' contract and judges each kind by its own rule:
   - **SLSA provenance** (`https://slsa.dev/provenance/v1`): its Fulcio chain and its Rekor entry against the pinned root, and the OIDC issuer `https://token.actions.githubusercontent.com`;
   - **npm publish attestation** (`https://github.com/npm/attestation/tree/main/specs/publish/v0.1`): npm's pinned attestation key (`keyUsage: npm:attestations`), valid when it signed, and its Rekor entry.

   Verdicts:
   - `{ verified: false }` is evidence that contradicts:
     - a signature, chain or Rekor entry that does not verify;
     - an altered statement;
     - a key used outside its window;
     - another issuer;
     - a statement signed with the other kind's material;
     - something that is not a bundle.
   - A throw is no judgement:
     - material refused under item 2;
     - a key, authority or Rekor log the snapshot does not hold;
     - a kind it does not know;
     - any error that is not one of the Sigstore library's own verification failures.
   - `{ verified: true, statement }` is given only when everything verifies, with the statement decoded from the bundle's own payload.

   The Sigstore libraries are loaded only when a bundle is judged, so a missing install reaches the consumers as a throw, never as a verdict.
4. **The two consumers** ([GAP4](gaps/GAP4-one-verifier-two-consumers.md)) use the same module:
   - **Confirm.** `engineering/13-source/github/scripts/confirm-with-verifier.mjs` calls the PACKAGES library entry `confirm(receipt, args, { verifier })` and that module's own `run`, so the result line and exit code are the command line's. It is reached as `packages-tool.sh confirm-with-verifier`, which names the ship module of the tool the checkout holds (CHG29), or answers UNKNOWN when the checkout holds none.
   - **Relation.** The `stagerun` step passes `verifier: provenanceVerifier` to `observeProvenance`.

   No other production file imports a Sigstore library.
5. **Separation and D3** ([GAP5](gaps/GAP5-authenticity-identity-correspondence.md)):
   - The verifier reads no subject, digest, source or commit.
   - HOSTS' `bound` decides identity.
   - CHG62's relation decides correspondence. The relation also requires both kinds: after its FAIL checks, a missing kind is UNKNOWN ("missing evidence"), so a missing attestation never hides a contradiction.

   Whether PACKAGES' own Confirm requires both kinds is PACKAGES' rule, and out of scope here.

### Test Cases

| Case | Verifies | What it checks |
|---|---|---|
| [TC628](gaps/GAP1-confirm-has-a-pinned-verifier.case.test.ts) (restated) | GAP1 | The private manifest and its four exact pins, lockfile integrity on every package, no run-time trust fetcher, and one `npm ci --ignore-scripts` in the Confirm job |
| [TC776](gaps/GAP2-trust-material-is-pinned-and-expires.case.test.ts) | GAP2 | Digests recomputed with Foundation; the 90-day and authoritative rules; refusal before retrieval (a future-dated manifest) and when expired, altered, missing, or claiming more; status at 31, 30 and 0 days and before retrieval; the status command with no install; both jobs reporting it |
| [TC780](gaps/GAP2-trust-acquisition-is-authenticated.case.test.ts) | GAP2 | The recorded acquisition checks offline (PASS, exit 0), and the record names the repository, the bootstrap and every version. Each of 13 single-change variants is FAIL and never PASS: other targets (including one of the same length), invalid or removed signatures, acquisition after the timestamp expired, a retrieval that is not the acquisition time, omitted or later expiries, a bootstrap mismatch, an unsigned newer root, unpinned evidence. Missing evidence is not PASS. No workflow acquires, and the check uses no network. The durable Case exists |
| [TC777](gaps/GAP3-two-attestations-two-rules.case.test.ts) | GAP3 | npm's real pair for sigstore@2.3.1 verifies offline and returns its statement. Altered, other-issuer, out-of-window and cross-material bundles give `false`. An unknown key, authority, log or kind throws |
| [TC778](gaps/GAP4-one-verifier-two-consumers.case.test.ts) | GAP4 | Through `packages-tool.sh`, a stand-in PACKAGES module receives the very verifier, with exit 0, 1 and 2 kept. With no install, the verifier still arrives and throws when used. The workflow composes both consumers. There is no other Sigstore importer |
| [TC779](gaps/GAP5-authenticity-identity-correspondence.case.test.ts) | GAP5 | HOSTS' own `observeProvenance` on its fake registry applies Engineering's verifier, and the real relation block judges the result: PASS for the real pair; FAIL for another artifact (authentic, not bound); FAIL for another commit; UNKNOWN on expired material; FAIL on a rejected bundle. Under D3, either kind alone is UNKNOWN, a contradiction stays FAIL, and the verifier reads nothing but authenticity |

The shared `gaps/provenance.fixture.ts` copies the scripts to a temporary folder and installs the pins there from the lockfile. The checkout is never written. A failed install is RED, never a skip.

`fixtures/sigstore-2.3.1-attestations.json` is HOSTS' recorded document (CHG26), copied unchanged. "Now" is always injected. No Case depends on today's date or on the network, apart from the install from the registry.

**Checked before this amendment (Linux, Node 24.24.0):**
- **Against the collector at `4939ade8`, the Cases are RED:** 2 of 68 tests pass.
  - The 2 that pass are TC779's "a contradiction is still FAIL when an attestation is missing" and "both attestations, authentic and bound, are PASS". Both hold today and must keep holding.
  - The other 66 fail.
- **Against a throwaway implementation of items 1 to 5, the Cases are GREEN:** 68 of 68, and its durable check passes. The throwaway held:
  - a real acquisition by its `acquire.mjs` on 2026-12-20, bootstrapped from the root in `@sigstore/tuf` 5.0.2's seeds: root v16, timestamp, snapshot 166, targets 14, npm role 9. Its expiry is **2027-03-14**, the signed expiry of the npm role, which is earlier than retrieval plus 90 days. D2's "never override an earlier authoritative expiry" applies at once;
  - the verifier, the entry and the `packages-tool.sh` verb;
  - the workflow changes.

  The throwaway was not committed.
- **Mutations of the throwaway:** each turned its Case RED, and the throwaway was GREEN again once restored:
  - M1, the issuer check dropped;
  - M2, the key window ignored;
  - M3, expiry ignored;
  - M4, a digest mismatch accepted;
  - M5, the 90-day rule ignored;
  - M6, the authoritative expiry ignored;
  - M7, an unknown kind giving `false`;
  - M8, an unknown key giving `false`;
  - M9, a rejection thrown;
  - M10, the verifier removed from Confirm;
  - M11, the verifier removed from the relation;
  - M12, the relation accepting a single kind;
  - M13, `npm install` in place of `npm ci`;
  - M14, a second tracked Sigstore importer;
  - M15, a future retrieval accepted;
  - M16, the TUF hash binding not checked;
  - M17, signature thresholds not checked;
  - M18, freshness at acquisition not checked;
  - M19, declared expiries accepted;
  - M20, evidence not pinned;
  - M21, the bootstrap not checked.

  The DO's mutation record repeats these on the delivered code.
- **Regression.** I ran the 39 other Case files that read `kaal-publishing.yml` or `packages-tool.sh` (301 tests).
  - The throwaway turns RED only tests whose intent this amendment changes:
    - Engineering CHG30 GAP2 (7 tests). Its stand-in PACKAGES is the command-line `kaal-packages.ts`, and Confirm now reaches the library entry. The DO moves the stand-in to the ship module (`run` and `confirm`), with the same records and assertions.
    - CHG62 GAP10's "a PASS relation" (1 test). It passes a single SLSA attestation, which D3 now reads as UNKNOWN. The DO adds the publish attestation.
  - The 4 failures already on the collector are unchanged: CHG46 GAP2, CHG51 GAP1, PACKAGES CHG30 GAP1 and PACKAGES T16.

### Expected publisher identity: an existing control, not this Change's (review of #5290)

Which repository, workflow and ref may publish is neither authenticity (CHG43) nor artifact binding (HOSTS `bound`). It is established today by:
- **The expected values:** the Owner's authorization, whose `trustedPublisher` declaration names the provider, repository, workflow and ref. Engineering's `engineering/.kaal/config/publishing.json` names the repository.
- **The comparison:** PACKAGES' Confirm (CHG30, REQ29, `publisher.ts` `correspond`). It compares the declared repository, ref and workflow with the publisher that HOSTS reports from the bound attestation. Once this Change supplies the verifier, HOSTS reports that publisher from the authenticated statement. Owner: PACKAGES.
- **A second comparison:** the workflow's own STOPGAP comparison in Confirm (repository against `publishing.json`, workflow against `kaal-publishing.yml`, commit against `stage.json`). It reads unauthenticated registry fields (`npm view`), so it is a cross-check, never authenticity evidence. Owner: Engineering.

**Gap, recorded and not filled here:** nothing requires the authorization to declare the repository and the workflow. `correspond` compares only the parts that are declared, so an authorization without them yields no identity comparison from PACKAGES. The fix belongs to whoever owns the authorization's shape: the Owner's authorization rules and PACKAGES REQ29. It needs its own Change. The verifier stays out of it, and its issuer check proves only that the certificate was issued for GitHub Actions.

### Needs, outside this Change

- **PACKAGES re-vendors HOSTS with CHG28's `source`.** The HOSTS that PACKAGES installs (0.0.1-rc.2) reports no source. Until it does, the relation stays UNKNOWN ("no attestation states a source"), even with both kinds authentic. This is PACKAGES' step.
- **The authorization declares the expected repository and workflow.** Today nothing requires this (see Expected publisher identity). It needs its own Change, by the owners of the authorization's shape.
- **PACKAGES' Confirm passes only with its own correspondence and a real attestation.** This Change makes authenticity establishable. It does not make a PASS.

### Order on the collector

1. This amendment.
2. Its DO: items 1 to 5, with the snapshot and its evidence acquired by `acquire.mjs` at DO time and the durable check, the two adjusted Case files, and the mutation record.
3. The ACT.
4. A separately reviewed promotion, with a coordinated WIRE proposal for the scripts and `kaal-publishing.yml`.

Nothing here authorizes a DO, a WIRE, a live run, a tag, a pin, a candidate, an evaluation, a staging or a publication. The rc.2 HOLD and GUIDES CHG30's block are unchanged.
