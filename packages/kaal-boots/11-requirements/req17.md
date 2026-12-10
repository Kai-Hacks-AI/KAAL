---
id: REQ17
guid: 65da4b9f-cb08-4641-8b14-eac540c396d6
---

# REQ17 - BOOTS checks a CASE declaration

`kaal verify case <directory>` reads the CASE declaration of the package in the explicit directory against the CASE standard BOOTS ships, and changes nothing. It answers through SHARES: PASS when the declaration is valid, FAIL with a diagnostic per finding when it is not, ERROR for misuse (a missing directory is a usage error, exit 3, and nothing is read), and UNKNOWN when the directory holds no declaration to judge. It is target-agnostic: any directory is a target, and the command knows nothing of who lists the targets. It verifies the declaration, not an installed registry, and it needs no installation of the package or of a workspace. Compliance is not a runtime dependency: the verified package does not import or invoke BOOTS. Engineering consumes BOOTS and supplies the explicit target directory.
