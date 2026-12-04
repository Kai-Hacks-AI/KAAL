---
id: REQ11
guid: 6e70e1f1-c976-47fd-b8c1-a495fa88ab43
---

Given the key frozen in a run record and an arm's report, TESTS observes each key row as GREEN when the report matches the key (outcome and completeness), RED when it differs, and UNKNOWN when the row is missing from the report.

**Verified by:** A fixture key and report with one matching row, one differing row and one missing row give GREEN, RED and UNKNOWN for them. A row whose outcome matches but whose completeness differs is RED, and so is a row whose completeness matches but whose outcome differs.
