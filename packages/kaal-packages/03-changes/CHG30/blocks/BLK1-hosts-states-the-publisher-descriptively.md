---
id: BLK1
guid: 496820b9-5059-48ab-ba70-2fb230cd53d6
need: HOSTS states what the registry says about a version's publisher in descriptive terms (the provider, and the repository and workflow where an observation such as the provenance states them), next to the identifiers, and states which artifact that provenance is bound to (the digest it names), so a consumer can compare a descriptive declaration by correspondence and establish that the evidence belongs to the published artifact.
role: consumer
---

# BLK1 - the publisher identity is observable descriptively

Need only: no solution and no status. HOSTS CHG26 (`observeProvenance`: publisher as stated, bound, authentic) is on main as source; PACKAGES consumes it through a HOSTS tarball built from main and pinned by digest (as CHG28 BLK2 did), so the DO waits for that tarball, not for another HOSTS Change. Origin: Engineering CHG37 BLK2 (#4697); the registry's own publisher record is only {id, oidcConfigId}.
