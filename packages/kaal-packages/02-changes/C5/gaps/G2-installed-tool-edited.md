---
id: C5-G2
guid: 131c4ce8-9705-4e53-bc21-11804b5b1450
targets: [c25fb1fd-2820-479b-b5b7-3064fa24d034]
---

# G2 - Failure of a bad compiler is checked through an installed variant

**Current:** The declared-build Case edits `node_modules/typescript` inside the installed package to fake a missing or mismatched compiler.

**Target:** It installs a PACKAGES tarball variant with a missing or other bundled compiler and runs the same command.

A declaration only: no status and no Case pointer.
