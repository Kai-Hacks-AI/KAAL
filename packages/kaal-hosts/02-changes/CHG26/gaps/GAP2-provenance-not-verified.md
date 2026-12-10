---
id: GAP2
guid: 1dbfdd6c-9f9f-4ba5-bd6f-2dc265df7bcc
targets: [fbe9afe3-9506-43d2-b89c-9768558a4ca8]
---

# GAP2 - HOSTS does not say whether the provenance it read is authentic

**Current:** Nothing verifies a signature, so a stated publisher cannot be trusted.

**Target:** The result states `authentic`, established by applying a caller-injected verifier to the very attestation bundle HOSTS consumed (HOSTS ships no verifier and no runtime dependency). No verifier means `null` and UNKNOWN. HOSTS reports the subject digest, the binding and the publisher from the statement the verifier returned. A bundle the verifier rejects, or whose verified statement differs from the one the bundle carries, is not authentic; a verifier that cannot run gives `null` and UNKNOWN. A separately retrieved copy of the attestations establishes nothing. A publisher from a bundle that is not authentic is marked `unverified`.

A declaration only: no status and no Case pointer.
