---
id: GAP1
guid: 1f2f4464-092e-41a6-a348-d2a25261cb25
targets: [fbe9afe3-9506-43d2-b89c-9768558a4ca8]
---

# GAP1 - HOSTS does not observe the provenance of a published version

**Current:** `viewPackage` says only that a version states attestations. HOSTS reads neither their content, their subject digest nor the publisher they state.

**Target:** `observeProvenance` reads the attestations of a version from the public registry and reports, as stated: each attestation's type, its subject name and sha512 digest, whether a subject digest equals the digest of the artifact the caller holds (`bound`), and the publisher as stated (repository, workflow path, ref, builder id). No attestations is PASS with `provenance: null`; an unreadable document is UNKNOWN.

A declaration only: no status and no Case pointer.
