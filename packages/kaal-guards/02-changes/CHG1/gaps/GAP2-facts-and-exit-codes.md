---
id: GAP2
guid: 6465a9f9-7ad0-48ca-8df4-46d08f31bac5
targets: [50a5b436-219f-4d81-8a61-219ebe339a91]
---

# GAP2 - facts and exit codes pass through

**Targets:** REQ2

**Current (main):** No `kaal-guards` package exists. The legacy `kaal-guard` reads `.kaal/config/guard/<name>.md`, not `guards.json`.

**Target:** The report states facts only. Each safeguard's exit code and output are captured unchanged; JSON output is carried as found and not interpreted, so a CONTROLS result passes through without GUARDS knowing its semantics. The command's own exit code follows the common command contract that SHARES owns (PASS, FAIL, UNKNOWN, tool failure): GUARDS does not define its own codes, and a safeguard that exited UNKNOWN is never collapsed into FAIL. There is no verdict field.
