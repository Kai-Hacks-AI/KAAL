---
id: REQ25
guid: 5d83e002-9cbb-4271-a243-164123cd73ee
---

# REQ25 - GUIDES is the same on every operating system because it touches none

What GUIDES ships (its command scripts and its shipped Test Cases) does no operating-system work of its own. It imports no `node:fs`, `node:path`, `node:os`, `node:child_process` or `node:url`, and reaches files, paths, programs and its own resources only through the public library of `@kaihacksai/kaal-hosts`, as HOSTS REQ10 asks of every package. Whatever differs between hosts (separators, drive letters, module specifiers, program shims) is decided in HOSTS and tested there on Linux, Windows and macOS; GUIDES holds no platform branch and no separator character for path work.
