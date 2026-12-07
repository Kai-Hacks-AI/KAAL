---
id: REQ1
guid: 14b9cae2-f49e-4687-b164-2aab92626f94
---

A Release declares its identity and composition in `release.md`: a `version` and its `contents`, a list of deliverables each written `<name>@<version>`. A deliverable is any artifact (a JavaScript package or not) and carries its own version; the versions need not equal the Release version or each other. The declaration is well formed when it has a version, has at least one deliverable, every deliverable has a name and a version, and no name is listed twice.

`kaal-releases composition <release-dir>` follows the common KAAL command contract of SHARES (`kaal-shares/result@1`, exit codes 0 to 3, help), and defines no envelope or exit-code mapping of its own. It is a deterministic check: outcome PASS (exit 0) when the declaration is well formed, FAIL (exit 1) when it is not, UNKNOWN (exit 2) when the Release cannot be read (no `release.md`, no version, no deliverables), never a pass; ERROR (exit 3) is an execution problem such as a missing argument. `help`, `--help` and `-h` print the help and exit 0. The composition-specific evidence is in the result's `detail`: the `version`, the `contents` as `{name, version}` and each `problems` entry with the deliverable and the reason.

The command reads only `release.md`. It does not read package files, impose a version policy, judge readiness, closure or publication, or import another KAAL capability; SHARES is the one allowed common dependency, for the contract only. A consumer may add a policy on top, for example KAAL Engineering requiring one version across its packages.

**Verified by:** TC1.
