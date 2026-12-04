---
id: G1
guid: 1adb06bc-285c-4eea-bdf3-962ba4164476
targets: [d7ecb1c5-c505-4568-a501-b603eeab8ba0]
---

# G1 - observe every outcome

**Targets:** REQ1

**Current (main):** `run` hands Node's output and exit status through. Load failure, crash, empty file and early exit are not distinguished from an ordinary failure.

**Target:** Each outcome is observed and reported (completeness and test outcomes apart, see G3): pass, fail, skip, todo, load failure, crash, empty file, early exit.
