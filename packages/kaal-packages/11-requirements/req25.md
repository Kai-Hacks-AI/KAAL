---
id: REQ25
guid: c3e0ade8-1c80-42dd-bb59-a79c0a9dcd84
---

# REQ25 - A delivery leaves a durable record

Shipping a verified artifact leaves a record, written once and never overwritten, that names the exact artifact (package, version, tarball and its integrity, package identity), the authorization the delivery ran under with the declarations it makes (as given, never inferred) and the whole answer of the destination mechanism, a refusal included, and the digest the shipper computed itself, so that the delivery can be audited without repeating it. A delivery that a gate refused before the destination was asked leaves none. The record stands whatever confirmation later finds, and confirmation names the record and the authorization it judged, so authorization, record and confirmation stay traceable when a release is interrupted or never confirmed. The record decides no release rule and states no time.
