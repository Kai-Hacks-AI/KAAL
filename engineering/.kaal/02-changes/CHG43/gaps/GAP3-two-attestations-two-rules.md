---
id: GAP3
guid: fcf3e924-dfa7-4d3c-8559-28e30b6185fb
---

# GAP3 - npm's two attestations are not judged by their own rules

**Current (main):** no attestation is verified. The rule this PLAN first stated (require the GitHub Actions issuer) would reject npm's publish attestation, which carries no certificate.

**Target:** each kind is judged by its own rule:
- **SLSA provenance** (`https://slsa.dev/provenance/v1`): its Fulcio certificate chain to the pinned trusted root, its Rekor entry, and the OIDC issuer `https://token.actions.githubusercontent.com`.
- **npm publish attestation** (`https://github.com/npm/attestation/tree/main/specs/publish/v0.1`): npm's pinned attestation key, valid at the time it signed, and its Rekor entry.

Each kind needs its own material. A bundle signed with the other kind's material does not verify.

Verdicts:
- `{ verified: false }` (FAIL): evidence that contradicts.
- A throw (UNKNOWN): a key, authority or Rekor log the snapshot does not hold, or a kind the verifier does not know.

A declaration only: no status and no Test Case pointer.
