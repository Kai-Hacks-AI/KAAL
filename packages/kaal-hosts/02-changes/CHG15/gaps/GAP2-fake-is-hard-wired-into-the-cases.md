---
id: GAP2
guid: d0840557-abec-4a1f-865c-334efd7b2fc3
targets: [dd0dab4e-3d9f-4f7c-91b7-a22180be2be8]
---

# GAP2 - The fake is hard-wired into the Cases

**Current:** The GitHub and destination Cases (TC7, TC8, TC20) import a fake server and pass its address to the library, so they can only run against the fake.

**Target:** Those Cases import no fake and hard-wire no endpoint. The run supplies the endpoint and the target.

A declaration only: no status and no Case pointer.
