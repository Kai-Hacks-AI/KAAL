---
id: GAP1
guid: 754df91b-dcec-4886-ab46-929f50b2fbd8
targets: [6297db71-f833-426d-9033-3b898d667b19]
---

# GAP1 - Help and misuse follow the common command contract

**Current:** `help` is treated as a usage error (exit 2, text on stderr). A command invoked wrongly, an unknown command and a missing argument exit 2 with no result on stdout.

**Target:** `help`, `--help` and `-h` are answered with plain help on stdout, exit 0 and no result line, for the command and for each of its subcommands, as SHARES states. A wrong invocation prints a conforming SHARES result with execution ERROR, the usage in its diagnostics, and exits with the code the SHARES library gives that result. What a command judges, and its own reports, do not change.

A declaration only: no status and no Case pointer.
