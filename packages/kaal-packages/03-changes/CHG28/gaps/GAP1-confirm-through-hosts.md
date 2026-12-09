---
id: GAP1
guid: 3676fd37-8255-40ae-8fdc-345b916f41e5
targets: [ec4004a0-586c-4cbe-bfc8-65e8863e0e96]
---

# GAP1 - Confirm reads the registry through HOSTS

**Current:** Confirm reads a local destination folder or observation files. It cannot read what npmjs holds.

**Target:** `confirm <pack.json> --registry <url> --dist-tag <tag>` reads the registry through HOSTS (a view, then a fetch of the published tarball hashed on arrival) and compares it with the Pack receipt: the version is published, the bytes received hash to the receipt's tarball integrity, and the dist-tag points at the version. A package or version the registry does not hold, other bytes, or another dist-tag is FAIL. A registry that does not answer or answers what it cannot be read from is UNKNOWN. `--expect staged` is always UNKNOWN, because the staging queue is not public. For a published version the identities the registry shows (`_npmUser`, and inside it `trustedPublisher` and `approver`) must agree with what the authorization declares: a difference is FAIL, and an identity that is shown without being declared, or declared without being shown, is UNKNOWN. Their presence alone is not agreement. The receipt is the Ship receipt or the Pack receipt, and the result says which. Given an authorization, Confirm refuses a Pack receipt as UNKNOWN unless the authorization declares `firstPublication: true`, the manual path of a release published by hand, which Confirm marks in its result (`manualPublication`) and which claims no staging; because only the Ship receipt binds the authorization, the staging and the artifact; a Ship receipt that records a refusal by npm, or whose own integrity differs from the packed one, is FAIL when the registry holds the version. Confirm names the receipt (and the authorization, when it is given) it judged by digest in `detail.trace`, whatever the outcome. Confirm sends no request that changes anything, and the registry address, the dist-tag and the version are inputs it decides nothing about.

A declaration only: no status and no Case pointer.
