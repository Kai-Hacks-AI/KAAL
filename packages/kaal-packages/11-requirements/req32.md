---
id: REQ32
guid: 508b9be3-c018-4fe7-a819-f92ac4117f06
---

# REQ32 - The manifest is publishable

The manifest of the package is publishable: it has no `private` property, `publishConfig.access` is `public`, and `repository` (a git URL of the KAAL repository with `directory` `packages/kaal-packages`), `homepage` and `bugs` point at the repository, as on the packages already on npmjs. Publishability is a property of the manifest only: it authorizes no Pick, Pack, tag or publication, each of which is the Owner's decision.
