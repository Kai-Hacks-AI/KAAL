---
id: GAP1
guid: 774ddfb4-e5cf-4b6c-9731-ce20b04e9f53
targets: [4f4c72da-be4b-4477-bf09-05b92060956c]
---

# GAP1 - HOSTS does not report the publicly observable identities and the stub flag of a published version

**Current:** `viewPackage` reports versions, integrity, shasum, tarball, time and dist-tags, and nothing else the package document states.

**Target:** `viewPackage` also reports, per version and exactly as the document states them: `stub`, the `_npmUser` name, `trustedPublisher` (`id`, `oidcConfigId`), `approver`, and whether attestations are present. A field the document does not state is `null`, never `false`.

A declaration only: no status and no Case pointer.
