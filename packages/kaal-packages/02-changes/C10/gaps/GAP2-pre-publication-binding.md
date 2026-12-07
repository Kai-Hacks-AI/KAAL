---
id: GAP2
guid: dced9f29-b408-40cf-aeaf-4993e6134d90
targets: [5b0d4a6e-8a27-4d1c-9f3e-2c6a7d9e1b44]
---

# GAP2 - The release tag binds to the exact shipped source before publication

**Current:** Nothing checks, before a version is published, that the release tag for it exists and stands for exactly the source that Pick selected and Pack packed. A tag at another commit, or a tarball other than the verified Pack artifact, could be released unnoticed.

**Target:** Before the Owner publishes, a check reads the Pack receipt, the tarball the receipt names and a repository, and keeps two facts apart. **Source identity:** it derives the release tag `<name>@<version>` from the receipt (the convention `@kaihacksai/<name>@<version>`, the package name already carrying the scope), finds that tag in the repository, and compares the package identity of the content at the tag's commit (SemVer and content digest, REQ11) with the identity in the receipt. **Tarball integrity:** it compares the integrity of the tarball the receipt names with the integrity in the receipt, so a tarball that was modified or substituted after Pack is found. The two are different evidence and neither stands in for the other: equal source identity says nothing about the bytes that will be published, and an intact tarball says nothing about its source. It confirms only when the tag exists, the identities are equal and the tarball is the one Pack verified. A readable repository that has no such tag, a tag that stands for content with another identity, and a tarball whose integrity differs from the receipt are observed discrepancies, unconfirmed and named separately. A repository or tarball that cannot be read is unavailable evidence and UNKNOWN. The check never repacks, publishes, tags or changes anything, and it contains no enforcement: it produces evidence that the consumer runs and judges. It does not judge who may create the tag or whether the tag can be moved, which are BLK1 and BLK3.

The evidence chain it serves runs unbroken from the protected tag, through the Pack receipt, the consumer's external evaluation and the Owner's authorization, to the bytes that are actually published, which Confirm reads back from the destination (GAP1). No step repacks.

A declaration only: no status and no Case pointer.
