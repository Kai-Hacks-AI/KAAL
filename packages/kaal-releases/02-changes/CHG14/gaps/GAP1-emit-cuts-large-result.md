---
id: GAP1
guid: c14ab357-54c1-4ddf-ae13-4f37d79b825d
targets: [34c6fd5a-e37b-44d4-92f7-67210b03aec3]
---

# GAP1 - a result larger than the pipe buffer is cut

**Current:** `emit` writes the result to stdout and calls `process.exit` at once. When stdout is a pipe, output still buffered beyond 64 KiB is dropped, so a reader gets a truncated, unparseable result while the exit status says PASS.

**Target:** REQ3 amended: the whole result of `route` reaches the reader, whatever its size; the command exits only after stdout has drained (the same holds for every command of the package, which share `emit`).

A declaration only: no status and no Case pointer.
