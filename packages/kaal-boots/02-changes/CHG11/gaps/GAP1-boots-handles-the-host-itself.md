---
id: GAP1
guid: 520c6f47-8c06-44f0-9086-768095ff578c
targets: [e8480b11-fbd2-4e96-9cba-a5eaf55697c0, fdfc7e2e-87f3-4540-8df2-79d492b58861]
---

# GAP1 - BOOTS handles the operating system itself

**Current:** `13-source/kaal.ts` imports `node:fs`, `node:path` and `node:url`: it resolves and validates workspace paths, compares and deploys directory trees, locks and rewrites the instructions file, and builds relative links itself.

**Target:** BOOTS source imports no `node:fs`, `node:path`, `node:os`, `node:child_process` and no `node:url`. The host is reached only through HOSTS (Owner, 7 Dec: no operating-system handling in BOOTS).

A declaration only: no status and no Case pointer.
