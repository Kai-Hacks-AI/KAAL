---
id: REQ36
guid: 8e6d782c-a942-4dbb-b0a7-b903d12c89de
---

# REQ36 - The release tag can be verified against an expected source commit

PACKAGES verifies the correspondence between a release tag and an expected source commit M, and nothing else. Given a repository, a tag name and M, it reports PASS when the tag exists and resolves to M, FAIL when the tag is missing or resolves to another commit, and UNKNOWN when the evidence cannot be obtained. A lightweight tag and an annotated tag both resolve to the commit they point at, and either must equal M. A missing tag is FAIL only when the authoritative repository has been read: a repository with no remote is its own authority, and a clone that has a remote is read through that remote. An incomplete or unreachable clone never produces FAIL, it produces UNKNOWN. The result speaks the SHARES command contract and its diagnostics name the expected and the observed commit. The verification reads only. It creates no tag, takes no authorization, and does not decide whether M was authorized or whether publication may proceed: verifying correspondence is not authorizing a release. Ship uses the same function for its tag gate (REQ34).
