---
id: REQ2
guid: 50a5b436-219f-4d81-8a61-219ebe339a91
---

The report states facts only. Each safeguard's exit code and output are captured unchanged; JSON output is carried as found and not interpreted, so a CONTROLS result passes through without GUARDS knowing its semantics. The command's own exit code follows the common command contract that SHARES owns (PASS, FAIL, UNKNOWN, tool failure): GUARDS does not define its own codes, and a safeguard that exited UNKNOWN is never collapsed into FAIL. There is no verdict field.

**Verified by:** a passing safeguard, a failing safeguard, one that exited UNKNOWN and one printing JSON: exit codes and output appear unchanged, the JSON is carried as found, and the command's exit code is the contract's PASS, FAIL or UNKNOWN code respectively, with UNKNOWN and FAIL distinct.
