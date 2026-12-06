---
id: REQ1
guid: 14b9cae2-f49e-4687-b164-2aab92626f94
---

A Release declares its identity and composition in `release.md`: a `version` and its `contents`, a list of deliverables each written `<name>@<version>`. A deliverable is any artifact (a JavaScript package or not) and carries its own version; the versions need not equal the Release version or each other. The declaration is well formed when it has a version, has at least one deliverable, every deliverable has a name and a version, and no name is listed twice.

`kaal-releases composition <release-dir>` reports the declared composition as JSON (`well_formed`, `contents`, and each problem with the reason) and exits 0 when it is well formed, 1 when it is not, 2 when the Release cannot be read (no `release.md`, no version, no deliverables), which is UNKNOWN, never a pass.

The command reads only `release.md`. It does not read package files, impose a version policy, judge readiness, closure or publication, or import another KAAL capability. A consumer may add a policy on top, for example KAAL Engineering requiring one version across its packages.

**Verified by:** TC1.
