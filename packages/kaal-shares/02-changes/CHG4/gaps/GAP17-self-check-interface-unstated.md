---
id: GAP17
guid: 74d67248-2df9-46c1-80db-0d17e77ac911
targets: [4eb4edd5-1347-457d-b54e-79217ca7176f]
---

# GAP17 - the self-check interface and its outcome semantics are not stated

**Targets:** REQ16

**Current (main):** `kaal-shares help` states the exit codes and `check`. Nothing states how a capability's self-check is invoked, or what PASS, FAIL, UNKNOWN and ERROR mean for it, so each capability would define its own.

**Target:** the invocation `kaal-<x> verify self` and the outcome semantics are part of the shared help and of `selfCheckHelp()`, as REQ16 states.
