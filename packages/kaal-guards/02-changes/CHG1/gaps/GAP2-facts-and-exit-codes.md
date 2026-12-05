---
id: GAP2
guid: 6465a9f9-7ad0-48ca-8df4-46d08f31bac5
targets: [50a5b436-219f-4d81-8a61-219ebe339a91]
---

# GAP2 - facts and exit codes pass through

**Targets:** REQ2

**Current (main):** No `kaal-guards` package exists. The legacy `kaal-guard` reads `.kaal/config/guard/<name>.md`, not `guards.json`.

**Target:** The report states facts only: each guard's exit code and output are passed through unchanged, and the run exits non-zero when any guard exited non-zero. There is no verdict field.
