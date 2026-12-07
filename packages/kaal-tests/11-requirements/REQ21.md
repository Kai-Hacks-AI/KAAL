---
id: REQ21
guid: 311c123c-c212-4a8e-9add-be7cd36ddab7
---

`kaal-tests verify <target>`, with an existing folder as its target, verifies every Case under that folder and nothing outside it, and prints the same one `kaal-tests/observer@1` report as `verify <package-dir>`, which is the case where the target is a whole package. The Cases of the target run concurrently, through node:test's own concurrency, with at least two running at once. The report is listed in path order and each Case has the outcome and execution fact it gets alone from `verify <guid>`, whatever order they finish in. A target with no Case gives an empty `cases` and `complete: false`, never a pass, and the exit goes through the SHARES command contract. A folder is the only selector: no list, configuration or new field.
