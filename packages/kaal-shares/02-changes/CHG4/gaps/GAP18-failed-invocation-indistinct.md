---
id: GAP18
guid: 45539edd-dc02-4db2-b7d0-50dd3d787c0d
targets: [ca49855a-bf32-4c50-ab2c-ca9f827386b0]
---

# GAP18 - a consumer cannot tell a failed invocation from a reported FAIL

**Targets:** REQ17

**Current (main):** `outcomeOfExit` maps an exit code to an outcome, but a consumer that reads only the exit code cannot tell "the command ran and reported FAIL (exit 1)" from "the command could not start". A missing SHARES dependency can produce no result at all.

**Target:** `interpretRun` separates a reported result from a failed invocation, and a failed invocation is always `ERROR`, as REQ17 states.
