---
id: GAP5
guid: 4e9e0241-18db-4358-9a35-5d8d88dd4966
---

# GAP5 - Authenticity is not kept apart from identity and correspondence, and one attestation can stand for both

**Current (main):** authenticity is never established. CHG62's relation passes on any single authentic attestation that states the recorded commit, so the SLSA provenance alone can satisfy it.

**Target:** three questions, each with its own answerer:
- **Authenticity:** the verifier answers whether an attestation is authentic, and reads nothing else.
- **Identity:** HOSTS' `bound` answers whether the attestation is about the exact artifact.
- **Correspondence:** CHG62's relation answers whether it names the recorded dispatch commit.

Decision D3: a relation PASS needs both of npm's attestations, each authentic and bound. A missing one is UNKNOWN, and it never hides a contradiction.

A declaration only: no status and no Test Case pointer.
