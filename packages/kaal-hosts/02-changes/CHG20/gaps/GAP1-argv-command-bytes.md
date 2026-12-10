---
id: GAP1
guid: 80ac07e5-521a-4d77-8b34-de349d13f3e8
targets: [d262c431-1be3-46c9-bd0c-42335c11dd64]
---

# GAP1 - HOSTS cannot run a program by argument list and return bytes

**Current:** `runCommand` takes a command line and returns text. A caller that needs no shell or binary output (a tarball on stdout) must spawn the program itself.

**Target:** `runArgv(program, args, {cwd, env, input})` never uses a shell, passes the parent environment unchanged unless told otherwise, and returns stdout as bytes, stderr, the exit status and whether the program started. A missing program is told apart from a program that ran and failed. (PACKAGES OS1)

A declaration only: no status and no Case pointer.
