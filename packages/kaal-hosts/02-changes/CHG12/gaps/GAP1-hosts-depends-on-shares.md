---
id: GAP1
guid: b26f4ac1-1dd6-4e50-92fe-fcf18a833ef6
targets: [0adf0dd6-3ebd-432e-81a1-7cc6f1501811]
---

# GAP1 - HOSTS is not yet a library without KAAL dependencies

**Current:** `package.json` lists and bundles `@kaihacksai/kaal-shares` and declares a `bin`; the commands use the SHARES library for the result, the exit code and the help.

**Target:** HOSTS is a library: no `bin`, no command layer, no KAAL dependency (REQ6 as amended).

A declaration only: no status and no Case pointer.
