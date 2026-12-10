---
id: GAP1
guid: 4cf11cb3-293b-47d9-9134-db677ca6f7d0
targets: [28bd0c3b-d051-4d36-b76d-0003afcc9a7d]
---

# GAP1 - one call checks the package standard of any package the consumer names

**Current:** `pick <folder>` already checks one folder, and the Engineering workflows already call it for HOSTS, SHARES and GUIDES. Nothing states that this is the standard check for every package, that PACKAGES knows no package, or that the result names the folder it judged.

**Target:** `pick <folder>` is the target-agnostic PACKAGES standard row: any package folder, one verdict per call, named in the result, exit 0 or 1 (SHARES contract). `pick`, `pack` and the tool tarball made once serve the prepare row of every capability. `14-operations/run-from-checkout.md` states the row for a consumer: loop your own targets and call it once per target. Documentation and one Case; no new verb, no new key and no new convention.

Origin: Kai (12-10) "its controls and tests must be target agnostic; Engineering, our consumer, would wire this". A declaration only: no status and no Case pointer.
