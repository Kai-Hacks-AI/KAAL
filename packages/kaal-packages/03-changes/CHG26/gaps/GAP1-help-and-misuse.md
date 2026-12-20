---
id: GAP1
guid: 3b0f6c52-71a4-4e0d-8c19-6e2d9a7f4b11
targets: [6297db71-f833-426d-9033-3b898d667b19]
---

# GAP1 - Help and misuse follow the common command contract

**Current:** `help` is a usage error (exit 2, stderr). A wrong invocation, an unknown command and a missing argument exit 2 with no result.

**Target:** `help`, `--help` and `-h` print plain help on stdout, exit 0, no result, for the command and each of Pick, Pack, Ship, Confirm and `list`. A wrong invocation prints a conforming ERROR result with the usage in its diagnostics and exits with the code the SHARES library gives it. What a command judges does not change.
