---
id: BLK1
guid: efc2f0a4-335b-49dc-97c1-2cc93efa1452
---

# BLK1 - the registry's provenance is observable

**Need:** a read of the provenance (repository, workflow, commit) of a published version through HOSTS' npmjs abstraction, so Confirm can reach PASS. Today the workflow reads `identities.provenance` from an output that never carries it, so it is always unobserved.

**Role:** consumer (Engineering workflow). Supplier: HOSTS (the read) and PACKAGES (Confirm).
