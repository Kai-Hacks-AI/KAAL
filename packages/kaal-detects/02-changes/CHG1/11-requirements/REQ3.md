---
id: REQ3
guid: 9eb63b23-7d47-4b05-ac2f-273b7fca0736
---

The known-red list is `known-red.json` beside the record: `{ "defect": <guid>, "cases": [<Case guid>] }`. A Case on the list is RED on the consumer's base (the line the Defect is closed against) on purpose while the Defect is open. The library reads it with `readKnownRed(text)`, which returns `undefined` for any other shape. It exposes the list and nothing about whether it may change: the ratchet (entries only removed) is judged by CONTROLS from two lists, never by DETECTS.

**Verified by:** `readKnownRed` over conforming and non-conforming lists (`test-cases/REQ3.test.ts`).
