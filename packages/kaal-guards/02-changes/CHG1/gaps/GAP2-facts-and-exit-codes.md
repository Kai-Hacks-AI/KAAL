---
id: GAP2
guid: 6465a9f9-7ad0-48ca-8df4-46d08f31bac5
targets: [50a5b436-219f-4d81-8a61-219ebe339a91]
---

# GAP2 - facts and exit codes pass through

**Targets:** REQ2

**Current (main):** No `kaal-guards` package exists. The legacy `kaal-guard` reads `.kaal/config/guard/<name>.md`, not `guards.json`.

**Target:** `protect` prints one `kaal-shares/result@1` as the last line of stdout and exits with the SHARES exit code for it (`exitCodeOf`). GUARDS defines no exit codes, statuses or result shape of its own; the SHARES contract is consumed, never copied. GUARDS' own report (subject, declared subjects, safeguards, skipped folders) travels in the opaque `detail`. Each safeguard's exit code and output are captured unchanged; JSON output, such as a CONTROLS result, is carried as found inside `detail` and never read. A safeguard's exit code keeps the meaning the contract gives it (PASS, FAIL, UNKNOWN); an exit code the contract does not define, or a failed execution, is UNKNOWN with a diagnostic, never PASS or FAIL. The outcome is FAIL if any safeguard is FAIL, else UNKNOWN if any is UNKNOWN, else PASS, and a shared UNKNOWN is never collapsed into FAIL. If GUARDS itself cannot execute, the result is `execution: failed` and the exit code is the contract's. There is no verdict field.
