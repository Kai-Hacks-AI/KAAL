---
id: GAP3
guid: b94a63af-9c76-452a-aaaf-118bab5af8dd
---

# GAP3 - ungoverned paths are a hint, never a failure

**Current (main):** a path with no config above it is not visible in the summary unless the package refuses it.

**Target:** the table gets one row `ungoverned | <n>` and, below it, one line per highest folder that holds ungoverned paths: `start governing: add <folder>/.kaal/config/release.conf (<k> paths)`; it says where a config is missing and never which route to use; it changes neither the verdict nor the exit status (a PASS stays a PASS, a FAIL keeps its reasons).

A declaration only: no status and no Test Case pointer.
