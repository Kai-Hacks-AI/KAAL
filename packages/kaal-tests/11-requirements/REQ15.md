---
id: REQ15
guid: a02e8106-a1bb-4a52-907e-dd741c30a2f8
---

`kaal-tests observe` also reads a retained run record (a TR, such as an eval `run.json` or a CI record) and reports what it shows in the same versioned Observer report, as facts only: which run, and what that run observed, with the `schema` value and no verdict. A record that is missing, unreadable or not in the expected format is reported as UNKNOWN and never as GREEN. Analysing runs is one script in TESTS, not one implementation per package. No Test Case reads a saved record: the record format is checked on fixtures. CONTROLS or the consumer judges the report.

**Verified by:** A fixture run record gives an Observer report that names the run and what it observed, with the `schema` value and no verdict field. A missing record, an unreadable one and one in another format each give UNKNOWN.
