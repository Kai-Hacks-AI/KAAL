---
id: GAP2
guid: 1dbfdd6c-9f9f-4ba5-bd6f-2dc265df7bcc
targets: [fbe9afe3-9506-43d2-b89c-9768558a4ca8]
---

# GAP2 - HOSTS does not say whether the provenance is authentic

**Current:** Nothing verifies a signature, so a stated publisher cannot be trusted.

**Target:** The result also states `authentic`: `true` only when npm's own verification reports the attestation verified for that package and version, `false` when npm reports it failed, `null` (and the result UNKNOWN) when it cannot be run or classified. HOSTS ships no Sigstore code, trust root or dependency. A publisher from an attestation that is not `authentic: true` is marked `unverified`.

A declaration only: no status and no Case pointer.
