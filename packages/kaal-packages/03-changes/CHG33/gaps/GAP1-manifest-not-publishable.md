---
id: GAP1
guid: 13b9beb7-ab9f-497a-b29b-f133ea8146f9
targets: [508b9be3-c018-4fe7-a819-f92ac4117f06]
---

# GAP1 - the manifest is not publishable

**Current:** `package.json` says `"private": true` and carries no publication metadata. Pick reports `visibility: private`.

**Target:** [REQ32](../../../11-requirements/req32.md). No `private`, `publishConfig.access` is `public`, and `repository` (with `directory` `packages/kaal-packages`), `homepage` and `bugs` point at the repository. Pick reports `visibility: public`.
