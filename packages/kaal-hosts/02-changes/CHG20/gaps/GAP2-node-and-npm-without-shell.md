---
id: GAP2
guid: 24c796d5-30a3-4a6d-8e2e-0bce23d93def
targets: [d262c431-1be3-46c9-bd0c-42335c11dd64]
---

# GAP2 - HOSTS cannot run Node or npm without a shell

**Current:** Callers pick `npm` or `npm.cmd` by platform and use `shell: true` on Windows.

**Target:** `runNode(script, args, opts)` runs the Node that is running; `npmEntry()` locates npm's JavaScript entry (or reports UNKNOWN when it cannot), so npm runs through `runArgv` with no shell on every OS. (OS2)

A declaration only: no status and no Case pointer.
