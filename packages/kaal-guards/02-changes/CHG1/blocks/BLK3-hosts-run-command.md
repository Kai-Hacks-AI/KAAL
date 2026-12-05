---
id: BLK3
guid: 02275115-e536-404a-bc5a-7f31d9e13b80
---

# BLK3 - HOSTS runs a command line the same on every OS

**Need:** A way, from the HOSTS package `@kaihacksai/kaal-hosts`, to run a command line in a given folder and get back whether it started, its exit code, stdout and stderr, the same on every OS. A command line may be a pipeline, and then it fails when any stage fails. A command that could not start is reported as not started, with a reason, never as an exit code that looks like a result. GUARDS then spawns nothing and checks no platform itself.

**From:** HOSTS, as the exclusive abstraction of OS-specific execution
