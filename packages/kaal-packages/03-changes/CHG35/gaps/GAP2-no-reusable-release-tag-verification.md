---
id: GAP2
guid: f8a0dc93-adfe-4b2a-bd77-2ac3bdbdebbd
targets: [8e6d782c-a942-4dbb-b0a7-b903d12c89de]
---

# GAP2 - The release tag cannot be verified apart from a delivery

**Current:** The only code that reads the release tag is `bind`, an internal helper that needs a Pack receipt and compares the content at the tag with the receipt's identity. It takes no expected commit, so it cannot say that the tag points at the authorized source commit M. Ship does not read the tag at all (GAP1). A package with no Pack receipt yet, or a consumer such as PLANS or Engineering's workflow that only wants to know whether the tag stands for M, has nothing to call.

**Target:** [REQ36](../../../11-requirements/req36.md). A verification of correspondence between the release tag and an expected source commit, separate from delivery, reusable by Ship, by Engineering's workflow and by whoever judges readiness.
