---
id: REQ4
guid: 02609b5a-f89f-42bb-aa80-3b6b23a042bc
---

The report is JSON versioned `kaal-reviews/report@1`. For each target row and arm it holds the observation (GREEN, RED or UNKNOWN, as supplied by an Observer), the baseline observation for the same row and arm, and their relation (same, better, worse, or unknown when either is UNKNOWN). Missing evidence is UNKNOWN, never GREEN. The report has no verdict field: whether the review passes is a Judge's decision.

**Verified by:** A fixture observation and baseline with one row each of same, better, worse and missing give those four relations; the missing row is UNKNOWN; the report has `version` and no `verdict` or `pass` field.
