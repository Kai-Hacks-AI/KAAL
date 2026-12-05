---
id: REQ2
guid: 50a5b436-219f-4d81-8a61-219ebe339a91
---

The report states facts only. Each safeguard's exit code and output are captured unchanged; JSON output is carried as found and not interpreted, so a CONTROLS result passes through without GUARDS knowing its semantics. The command exits 0 when every safeguard exited 0, 1 when a safeguard exited non-zero, 2 for UNKNOWN (REQ4) and 3 for a failure of the tool itself. There is no verdict field.

**Verified by:** A passing and a failing safeguard, one printing JSON: exit codes and output appear unchanged, the JSON is carried as found, and the command exits 1.
