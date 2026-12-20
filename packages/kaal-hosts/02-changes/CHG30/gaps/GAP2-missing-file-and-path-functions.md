---
id: GAP2
guid: 3834f172-5d74-419f-8176-c5afb55547f8
targets: [36bc0733-c9cd-4666-8c75-a70ea86e5377]
---

# GAP2 - HOSTS has no file bytes, directory entries, path composition or text writing

**Current:** A package that reads a file's bytes, lists one directory, joins or resolves a path, or writes a file, does it with `node:fs` and `node:path` itself.

**Target:** `readBytes`, `listEntries`, `joinPath`, `parentPath`, `absolutePath` and `writeText` in the public library, the same on every host, as REQ10 items 12 to 15.

A declaration only: no status and no Test Case pointer.
