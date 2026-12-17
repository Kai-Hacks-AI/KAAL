---
id: REQ36
guid: 8e6d782c-a942-4dbb-b0a7-b903d12c89de
---

# REQ36 - The release tag can be verified against an expected source commit

PACKAGES verifies the correspondence between a release tag and an expected source commit M, and nothing else. Given a repository, a tag name and M, it reports PASS when the tag exists and resolves to M, FAIL when the tag is missing or resolves to another commit, and UNKNOWN when the evidence cannot be obtained. A lightweight tag and an annotated tag both resolve to the commit they point at, and either must equal M. Both PASS and FAIL require authoritative evidence: the caller names the repository of record (`--remote`, a configured remote, a URL or a path) and the check reads the tags there. A missing tag is FAIL only when that read succeeded and shows no such tag. The absence of a configured remote establishes nothing: a repository the caller does not declare authoritative, an incomplete clone, a clone whose remote configuration was removed and a remote that cannot be read all give UNKNOWN, never PASS and never FAIL. The result speaks the SHARES command contract and its diagnostics name the expected and the observed commit. The verification reads only. It creates no tag, takes no authorization, and does not decide whether M was authorized or whether publication may proceed: verifying correspondence is not authorizing a release. Ship uses the same function for its tag gate (REQ34).
