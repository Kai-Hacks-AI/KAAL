---
id: REQ18
guid: 3dc914e3-47bf-41bd-a5b1-cb07175c44e1
---

# REQ18 - The manifest is publishable

The manifest of the package is publishable: it has no `private` property, `publishConfig.access` is `public`, and `repository` (a git URL of the KAAL repository with `directory` `packages/kaal-guides`), `homepage` and `bugs` point at the repository, as on the packages already on npmjs. Publishability is a property of the manifest only: it authorizes no Pick, Pack, tag or publication, each of which is the Owner's decision.
