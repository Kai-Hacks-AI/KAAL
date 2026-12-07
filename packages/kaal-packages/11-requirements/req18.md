---
id: REQ18
guid: 5e1afb9c-4442-41bc-8b29-1a5d5d9dc99d
---

# REQ18 - The package standard is checked against any package directory

PACKAGES states the standard a KAAL package follows as checks that run against a package directory given to them, the way `pick` takes one, so that any package can be challenged, including PACKAGES itself. Each check reports PASS, FAIL or UNKNOWN for its own rule and names the evidence. The standard covers: the Skill holds the package's scripts and the declared `bin` lies inside `skills/<name>/scripts/`; `dist/` is not a shipped path; a Skill's `evals/` ships with it when it has them; the package declares itself with the manifest `kaal` object; dependencies are ordinary npm dependencies, not bundled and not `file:` or link specifications; and file and operating-system handling stay out of the package unless the package is HOSTS: the shipped source of any other package imports none of `node:fs`, `node:path`, `node:os` and `node:child_process` (bare or with the `node:` prefix) and does not read the platform. The command contract (`help` answers plain text and exits 0) and the single-Skill distribution (REQ17) belong to the same standard and are checked the same way. The Skill's own shape (`SKILL.md`, the optional LASER folders, the guidance files) is the LASER convention that GUIDES owns, on top of agentskills.io. PACKAGES does not restate it: it reads GUIDES' verdict from a SHARES result handed to it, and a missing verdict is UNKNOWN. A check detects and reports. Whether a result gates anything is a consumer decision.
