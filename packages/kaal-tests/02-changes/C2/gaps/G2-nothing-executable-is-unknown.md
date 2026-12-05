---
id: G2
guid: 9f786bdd-a269-4abd-9e2c-19fbd26d91a8
targets: [5f769fd5-48aa-4224-b110-4bca8fa9faf9]
---

# G2 - a file with nothing executable is UNKNOWN

**Targets:** NFR5

**Current (main):** `kaal-tests run` on a prose Case crashes with ERR_UNKNOWN_FILE_EXTENSION and is reported as a failure.

**Target:** The wrapper reports `UNKNOWN: <file> has nothing executable` with exit code 3, and a passing or failing test file still gives 0 and 1.
