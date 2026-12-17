---
id: GAP1
guid: 37b6fc61-dafd-425e-80d2-4e3c822bece1
targets: [4e0a3564-38d8-40d7-8080-effd638dd127]
---

# GAP1 - Ship stages a package whatever the release tag says

**Current:** Ship checks the authorization against the Pack receipt, the policy and the supplied protection evidence, and the tarball against its integrity. It never looks at the release tag. `bind` can compare the tag with the receipt, but nothing requires it before delivery, and the authorization's `sourceRevision` is optional and unread by Ship's gates.

**Target:** [REQ34](../../../11-requirements/req34.md). Before npm or the destination is asked, Ship refuses unless the tag exists, resolves to the authorization's `sourceRevision`, stands for the receipt's identity, and is protected.
