---
id: GAP2
guid: 6465a9f9-7ad0-48ca-8df4-46d08f31bac5
targets: [50a5b436-219f-4d81-8a61-219ebe339a91]
---

# GAP2 - facts and exit codes pass through

**Targets:** REQ2

**Current (main):** No `kaal-guards` package exists. The legacy `kaal-guard` reads `.kaal/config/guard/<name>.md`, not `guards.json`.

**Target:** The report states facts only. Each safeguard's exit code and output are captured unchanged; JSON output is carried as found and not interpreted, so a CONTROLS result passes through without GUARDS knowing its semantics. The command exits 0 when every safeguard exited 0, 1 when a safeguard exited non-zero, 2 for UNKNOWN (REQ4) and 3 for a failure of the tool itself. There is no verdict field.