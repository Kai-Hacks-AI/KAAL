---
id: REQ1
guid: 14b9cae2-f49e-4687-b164-2aab92626f94
---

A Release declares its identity and scope in `release.md`: a `version` and the `packages` it contains (package directory names). The scope holds only when every listed package exists, is listed once, and carries exactly the Release version as the `version` of its `package.json`. `kaal-releases scope <release-dir> <packages-dir>` reports the scope as JSON (`holds`, and each package that breaks it with the reason) and exits 0 when it holds, 1 when a package breaks it, 2 when the Release cannot be read (no `release.md`, no version, no packages), which is UNKNOWN, never a pass.

The command reads only the Release and the `package.json` files. It does not judge readiness, closure or publication, and it imports no other KAAL capability.

**Verified by:** TC1.
