---
id: REQ18
guid: 5e1afb9c-4442-41bc-8b29-1a5d5d9dc99d
---

# REQ18 - A source package is verified against the common KAAL package structure

PACKAGES owns a reusable conformance suite that verifies a source package, given to it as a directory, against the common KAAL package structure. The structure it checks is canonical and written down once as a declaration that the suite reads: the mandatory root artifacts (`AGENTS.md`, `README.md`, `package.json`), the mandatory development folders (`10-intent`, `11-requirements`, `12-architecture`, `13-source`, `14-operations`), the folders and files the structure names as optional, the closed folders that hold nothing but their named children, and the manifest declarations a package must make (`name`, `license`, `files`, the `kaal` object). A mandatory part that is missing and a part the structure does not name are findings. The suite is a set of individually executable, parameterised criteria on the standard Node test machinery, answers a SHARES result, and has no runtime dependency on KAAL TESTS. It verifies the package against the standard. It does not execute the package's own Cases.
