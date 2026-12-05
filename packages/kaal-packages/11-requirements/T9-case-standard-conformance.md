---
id: TC9
guid: d16032b7-bad9-4190-acbe-d74a801388c1
verifies: [6ef75799-2098-4c39-8576-57a237286e62]
---

# TC9 - PACKAGES conforms to the Case standard

Ask TESTS for its conformance report of the PACKAGES tree. Expect no Case without `verifies`, no dangling guid, no stored reverse link, no target without `id` and `guid`, no Case away from the target it verifies (`case-not-beside-target`), and REQ4 and REQ5 listed as untested. The Case reads the TESTS report only. It is given the report of the PACKAGES tree alone, reads nothing of another package and traverses nothing itself. It runs and reads no other Case.
