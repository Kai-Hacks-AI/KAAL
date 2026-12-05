---
id: T11
guid: b34e788c-40f0-43c5-9653-b95628872b28
verifies: [0bbfcced-dab4-48ba-b9d8-c05399bc64c7]
---

# T11 - A declared build carries non-TypeScript files

Install the PACKAGES tarball offline into a consumer. Pick a fixture that declares a TypeScript build and also declares a source folder of non-TypeScript files (a `SKILL.md`, a reference and a data file) with a destination inside its shipped output. Expect a successful receipt that lists those files at the declared destination, with their content unchanged, and a packed tarball that contains them there beside the emitted JavaScript. A missing source, or a destination that escapes the shipped output, yields no successful receipt. The Case uses only the installed command and its documented outputs. It is described now and made executable in the DO.
