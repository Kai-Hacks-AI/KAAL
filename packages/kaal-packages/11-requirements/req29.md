---
id: REQ29
guid: bf31e660-5775-4865-b8ea-280ce1b5203b
---

# REQ29 - Confirm compares a descriptive publisher declaration with the registry's publisher identity by correspondence

An authorization may declare the trusted publisher descriptively (provider, repository, workflow) and may add the identifiers npmjs uses (`id`, `oidcConfigId`). Confirm compares each declared part with what the registry states about the publisher, part by part. A part the registry states and that agrees is agreement; a part that contradicts is FAIL; a declared part that no observation states is UNKNOWN and is named, never agreement and never FAIL. A declaration alone is never proof, and neither is a description that merely matches it: agreement on the publisher is established only by evidence HOSTS observes independently of the authorization, and only when that evidence (the provenance) is bound to the published artifact, that is, it names the artifact's own digest. Provenance of another artifact is FAIL. A registry that states the publisher in another shape than the declaration (opaque identifiers against a description) is not a disagreement by itself. Identifiers the authorization declares are compared for equality. The comparison asks the registry only through HOSTS.

The correspondence is deterministic and auditable. It is a fixed table that names, for each provider a declaration can name, which observed field each declared part is compared with (and how), and the result names every part with the declared value, the observed value and the verdict. No free text is interpreted. A provider the table does not name is UNKNOWN, never a guess, so another publishing target is one more table entry and no change to the authorization, to HOSTS or to the other parts of Confirm. PASS needs the provenance to be authentic as HOSTS establishes it (not merely stated); stated but not established is UNKNOWN.
