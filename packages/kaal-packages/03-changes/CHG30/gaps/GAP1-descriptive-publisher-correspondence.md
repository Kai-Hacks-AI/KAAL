---
id: GAP1
guid: 3dafdc5f-dbc0-4dbe-8162-117dc732488b
targets: [bf31e660-5775-4865-b8ea-280ce1b5203b]
---

# GAP1 - a descriptive publisher declaration corresponds to the registry's identity

**Current:** Confirm compares the declared `trustedPublisher` with what the registry shows by equality (`same(declared, shown)`, `ship.ts`). A descriptive declaration (provider, repository, workflow) never equals the registry's {id, oidcConfigId}, so Confirm can only FAIL on it.

**Target:** Confirm compares each declared part by correspondence as REQ29 states: agreeing parts agree, contradicting parts FAIL, parts no observation states are UNKNOWN and named, identifiers compare equal. PASS needs every declared part established by evidence that HOSTS observes and that is bound to the published artifact (its digest equals the artifact's); provenance of another artifact is FAIL. The authorization stays descriptive; the declaration is never proof. `npmUser` and `approver` keep their present comparison. What the registry states comes from HOSTS (BLK1); PACKAGES adds no knowledge of npmjs.

Origin: Engineering CHG37 BLK2 (#4697), CPO recommendation to keep the authorization descriptive. A declaration only: no status and no Case pointer.
