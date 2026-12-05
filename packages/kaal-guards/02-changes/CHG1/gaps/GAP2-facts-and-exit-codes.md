---
id: GAP2
guid: 6465a9f9-7ad0-48ca-8df4-46d08f31bac5
targets: [50a5b436-219f-4d81-8a61-219ebe339a91]
---

# GAP2 - facts and exit codes pass through

**Targets:** REQ2

**Current (main):** No `kaal-guards` package exists. The legacy `kaal-guard` reads `.kaal/config/guard/<name>.md`, not `guards.json`.

**Target:** `protect` prints one `kaal-shares/result@1` as the last line of stdout and exits with the SHARES exit code for it (`exitCodeOf`). GUARDS defines no exit codes, statuses or result shape of its own; the SHARES contract is consumed, never copied. GUARDS' own report (subject, declared subjects, safeguards, skipped folders) travels in the opaque `detail`. Each safeguard's exit code and output are captured unchanged; JSON output, such as a CONTROLS result, is carried as found inside `detail` and never read.

Each safeguard declares its `kind` explicitly, `deterministic` or `judgement`, as the SHARES contract defines them; GUARDS knows no functional capability and infers nothing from a command. A declaration without a valid kind is invalid, so its subject is UNKNOWN. A deterministic safeguard's exit code keeps the meaning the contract gives it (PASS, FAIL, UNKNOWN); a code the contract does not define, or an execution ERROR, is a safeguard in ERROR, never PASS or FAIL. A judgement safeguard that completed (exit 0) is never a PASS: it is reported as `judged`, its conclusion stays in its own output, and it contributes no evidence outcome; a judgement that did not complete is a safeguard in ERROR. A subject with no deterministic safeguard has no evidence outcome from GUARDS: the outcome is UNKNOWN with a diagnostic. The aggregate over mixed safeguards is REQ8. A shared UNKNOWN is never collapsed into FAIL. If GUARDS itself cannot execute, the result is `execution: ERROR` and the exit code is the contract's. There is no verdict field.
