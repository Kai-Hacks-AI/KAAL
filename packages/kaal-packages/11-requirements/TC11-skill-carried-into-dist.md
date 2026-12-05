---
id: TC11
guid: b34e788c-40f0-43c5-9653-b95628872b28
verifies: [0bbfcced-dab4-48ba-b9d8-c05399bc64c7]
---

# TC11 - A declared build carries a Skill into the tarball

Install the PACKAGES tarball offline into a consumer. Pick a fixture that declares a TypeScript build and a Skill (a source folder holding a `SKILL.md`, a reference, a data file and a TypeScript script, and the name). Expect a successful receipt that lists the files under `skills/<name>/`, with the non-TypeScript files unchanged and the script compiled to JavaScript beside them, and no TypeScript source. Pack the receipt and expect the tarball to hold them at `skills/<name>/` beside the emitted JavaScript. A missing source folder or a name that is not a plain directory name yields no successful receipt. The Case uses only the installed command and its documented outputs. It is executable now and RED until the DO closes G1.
