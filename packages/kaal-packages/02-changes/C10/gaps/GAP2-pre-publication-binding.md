---
id: GAP2
guid: dced9f29-b408-40cf-aeaf-4993e6134d90
targets: [5b0d4a6e-8a27-4d1c-9f3e-2c6a7d9e1b44]
---

# GAP2 - The release tag binds to the exact shipped source before publication

**Current:** Nothing checks, before a version is published, that the release tag for it exists and stands for exactly the source that Pick selected and Pack packed. A tag at another commit, or a tarball other than the verified Pack artifact, could be released unnoticed.

**Target:** Before the Owner publishes, a check reads the Pack receipt and a repository. It derives the release tag `<name>@<version>` from the receipt (the convention `@kaihacksai/<name>@<version>`, the package name already carrying the scope), finds that tag in the repository, and compares the package identity of the content at the tag's commit (SemVer and content digest, REQ11) with the identity in the receipt. It confirms only when the tag exists and the identities are equal. A repository that is readable and has no such tag, or whose tag stands for content with another identity, is an observed discrepancy and unconfirmed, named separately. A repository that cannot be read is unavailable evidence and UNKNOWN. The check publishes, tags and changes nothing, and it does not judge who may create the tag or whether the tag can be moved, which are BLK1 and BLK3.

A declaration only: no status and no Case pointer.
