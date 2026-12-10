---
id: GAP2
guid: 7bb90aa3-e9b1-4eab-936f-ba94f46f9c12
targets: [4f4c72da-be4b-4477-bf09-05b92060956c]
---

# GAP2 - HOSTS does not return a structured result from a stage publish

**Current:** `stagePublish` returns the exit code, stdout and stderr; a caller parses npm's text.

**Target:** `stagePublish` returns, on success and on refusal: the stage id npm printed (`null` when none), the package name and version from the tarball's own `package.json`, the tag, the sha512 integrity HOSTS computed from the file, the npm version, the exit code and the raw output. A success with no readable stage id is UNKNOWN.

A declaration only: no status and no Case pointer.
