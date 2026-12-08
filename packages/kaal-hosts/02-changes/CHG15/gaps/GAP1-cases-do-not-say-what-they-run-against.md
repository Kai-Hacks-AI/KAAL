---
id: GAP1
guid: da3a8e5e-b708-43df-b597-c6e6c172b851
targets: [dd0dab4e-3d9f-4f7c-91b7-a22180be2be8]
---

# GAP1 - Cases do not say what they run against

**Current:** No Case of HOSTS declares which abstraction it tests or whether it runs against a fake or the real thing.

**Target:** Every Case declares `abstraction` and `runs-against` in its front matter.

A declaration only: no status and no Case pointer.
