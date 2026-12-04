---
id: C5-G2
guid: 131c4ce8-9705-4e53-bc21-11804b5b1450
targets: [c25fb1fd-2820-479b-b5b7-3064fa24d034]
---

# G2 - Failure of a bad compiler is checked through an installed variant

**Current:** The declared-build Case edits `node_modules/typescript` inside the installed package to fake a missing or mismatched compiler.

**Target:** It supplies the invalid compiler through a public Pick input and runs the installed command, without opening or rewriting the PACKAGES tarball or installation. The input is REQ7's `--compiler <directory>`: a directory holding the whole toolchain, which Pick checks against the pins instead of the bundled one. Every toolchain package PACKAGES pins and bundles (today `typescript`; C6 adds `@types/node`) must be present at its pinned version. A missing directory, a missing package or another version yields no successful receipt and a message that names the cause.

A declaration only: no status and no Case pointer.
