---
id: REQ1
guid: 5c25d821-b4a1-44dd-bb0a-2c3fa19e314b
---

The planned RED is supplied as data, never kept by hand in CONTROLS. The rule is `check debt` of kind `planned` and carries `planned`, a plain list of Case guids whose RED is allowed. CONTROLS reads no CHANGES, PLANS or TESTS layout: the consumer (Engineering) assembles the list from the open Changes' gaps, blocks and targets. A RED Case that the list does not name is an unrecorded RED.

**Verified by:** `test-cases/REQ1-supplied.test.ts`.
