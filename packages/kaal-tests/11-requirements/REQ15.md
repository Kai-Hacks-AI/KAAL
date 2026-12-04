---
id: REQ15
guid: a02e8106-a1bb-4a52-907e-dd741c30a2f8
---
`kaal-tests observe --record <file>` also reads a retained run record (a TR, such as an eval `run.json` or a CI record) and prints the same versioned Observer report with one more section, `runs`, of facts only: `"runs": { "<run id>": { "record": "<file>", "status": "read", "facts": { "rehearsal": "<id>", "runtime": { ... }, "arms": ["<arm name>", ...] } } }`. The `facts` are what the record itself states (its `rehearsal`, `runtime` and the names of its `arms`), copied and not interpreted. A record that is missing, unreadable or not in the expected format gives `"runs": { "<file>": { "record": "<file>", "status": "unknown", "reason": "missing" | "unreadable" | "foreign" } }` and never GREEN. The report holds no verdict, and CONTROLS or the consumer judges it. Analysing runs is one script in TESTS, not one implementation per package. No Test Case reads a saved record: the format is checked on fixtures.

**Verified by:** A fixture run record gives `runs["<run id>"]` with status `read` and exactly the observed facts of that record (rehearsal, runtime node and os, arm names). A missing, an unreadable and a foreign record give status `unknown` with reason `missing`, `unreadable` and `foreign`, and no GREEN. Neither report has a verdict field.
