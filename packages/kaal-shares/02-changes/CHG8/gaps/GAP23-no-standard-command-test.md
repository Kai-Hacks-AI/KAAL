---
id: GAP23
guid: 8bd3c8b1-29ca-464e-953e-a2c0be6e5340
targets: [13256c1f-1ab3-4651-a524-20c90fcf521e]
---

# GAP23 - no standard test of a command

**Targets:** REQ20.

**Current (main):** SHARES judges one result, a failed invocation and itself, but offers no single, target-agnostic test of a capability's command. A consumer composes its own, per target.

**Target:** `judgeCommand` and `kaal-shares verify command` exist and judge the captured runs of any target (help, a result run and a misuse run, all mandatory; a missing one is UNKNOWN) by the three checks of REQ20, PASS, FAIL, UNKNOWN or ERROR as there.
