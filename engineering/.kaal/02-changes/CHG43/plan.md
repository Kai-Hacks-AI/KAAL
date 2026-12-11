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
