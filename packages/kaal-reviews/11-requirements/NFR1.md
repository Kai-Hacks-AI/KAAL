---
id: NFR1
guid: be5e22de-4adf-4841-abdd-38c834a70682
---

Run and report only. kaal-reviews does not create eval definitions, observe a Case outcome itself, judge a report, wire a PR check or the queue, decide which arms a PR or the queue uses, or change a ruleset. It has no runtime dependency and no import of another capability: it consumes an Observer's observation and a runtime's session through their JSON, and ends in the report. It runs on Node >=24 from erasable TypeScript source and ships compiled `.js` in `dist`.

**Verified by:** Review of the shipped content: no import leaves the package apart from `node:*`, and no `verdict` field exists. The Cases run on Node >=24.
