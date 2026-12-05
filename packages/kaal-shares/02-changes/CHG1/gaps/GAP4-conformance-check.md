---
id: GAP4
guid: 63bb4e6a-42e0-4b3d-9742-1c64a5b05a64
targets: [35b84582-1272-4c62-a66e-80bfd5cb39c8]
---

# GAP4 - conformance check

**Targets:** REQ4

**Current (main):** The package does not exist. KAAL has no shared result contract: CONTROLS (#3988) and GUARDS (#3983) would each define exit codes and result shapes, and TESTS `observe` has its own.

**Target:** `kaal-shares check <result.json> [--exit <code>]` checks that a result conforms to the envelope and, when `--exit` is given, that the exit code a command returned is the one the result requires. It is itself a SHARES result: `PASS` when conforming, `FAIL` when readable but not conforming (for example a completed judgement without a conclusion, a failed execution that carries an outcome, an unrecognised kind or malformed diagnostics) or the code differs, `UNKNOWN` when the file is missing or unreadable, execution failed (3) on wrong usage. Unknown extra fields are ignored.
