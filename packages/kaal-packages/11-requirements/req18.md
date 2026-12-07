---
id: REQ18
guid: 5e1afb9c-4442-41bc-8b29-1a5d5d9dc99d
---

# REQ18 - A source package is verified against the common KAAL package structure

PACKAGES owns a reusable conformance suite that verifies a source package, given to it as a directory, against the common KAAL package structure. PACKAGES also owns the one canonical declaration of that structure, [package-structure.json](package-structure.json), which the suite reads. Engineering consumes it and keeps no competing definition. The declaration names the mandatory root artifacts and development folders, the optional ones, the generated and the transitional ones, the closed folders and the children each may hold, the file patterns allowed anywhere (Cases sit beside what they test), the manifest declarations a package must make, and the exemptions, each named explicitly. A missing mandatory part and a part the declaration does not name are findings, with no implicit exemption. The suite is a set of individually executable, parameterised criteria on the standard Node test machinery, answers a SHARES result, and has no runtime dependency on KAAL TESTS. It verifies the package against the standard. It does not execute the package's own Cases.
