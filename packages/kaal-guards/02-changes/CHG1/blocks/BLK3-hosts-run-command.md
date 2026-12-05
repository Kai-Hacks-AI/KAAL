---
id: BLK3
guid: 02275115-e536-404a-bc5a-7f31d9e13b80
---

# BLK3 - HOSTS runs a command line the same on every OS

**Need:** The package `@kaihacksai/kaal-hosts` exports `runCommand({ command, cwd })` returning `{ started, exitCode, stdout, stderr }`. A command line may be a pipeline and then fails when any stage fails, on every OS. A command that could not start gives `started: false` with a reason, never an exit code that looks like a result. GUARDS then spawns nothing and checks no platform itself.

**From:** HOSTS, as the exclusive abstraction of OS-specific execution
