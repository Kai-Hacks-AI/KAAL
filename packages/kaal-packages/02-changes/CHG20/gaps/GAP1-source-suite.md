---
id: GAP1
guid: 1be71777-762a-43e9-a615-b3b6b94b3d17
targets: [5e1afb9c-4442-41bc-8b29-1a5d5d9dc99d]
---

# GAP1 - `verify source` checks a source package against the common structure

**Current:** There is no check of a source package's structure in PACKAGES. Pick judges the manifest and what it selects. Engineering keeps a layout reference and a layout check of its own, which PACKAGES does not read.

**Target:** `kaal-packages verify source <package-dir>` runs the source suite (a `node:test` file with one test per rule, the directory as its parameter) and answers one SHARES result (`kaal-shares/result@1`, deterministic) whose `detail.rules` lists `{rule, status, detail}` for: `root-required` (the mandatory root artifacts of the declaration), `folders-required` (the mandatory development folders), `no-unnamed-content` (a root item the structure does not name, and a child the structure does not name inside a closed folder, are findings) and `manifest-declared` (`name`, `license`, `files`, and the `kaal` object). A failed rule is FAIL with its rule id and any other failure is an ERROR execution. The structure is the one declaration [package-structure.json](../../../11-requirements/package-structure.json), owned by PACKAGES and read by the suite (`--structure <file>` names another declaration for a Case), so a layout change edits the declaration and no test. Engineering consumes the declaration and keeps no competing one.

A declaration only: no status and no Case pointer.
