---
id: GAP1
guid: 73ae55d2-fb01-4317-90e3-fc7162a501d7
targets: [d262c431-1be3-46c9-bd0c-42335c11dd64]
---

# GAP1 - HOSTS cannot run Node's test runner with a reporter module

**Current:** A caller who runs `node --test` builds its arguments itself. `--test-reporter` takes a module specifier, and an absolute path is one on Linux and macOS but not on Windows (GUIDES #5272).

**Target:** `runNodeTests(files, options)` runs Node's test runner with a reporter module given by path or a built-in reporter by name, and the reporter loads on every host.

A declaration only: no status and no Test Case pointer.
