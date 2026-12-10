---
id: GAP1
guid: fb8e41b9-1c83-40ee-903c-d1e0445230e6
targets: [2b93d90b-8764-49c2-8b45-86c84213b749]
---

# GAP1 - A capability cannot be installed into .kaal

**Current:** `kaal init` takes no package, and `kaal install <package> <skill>` copies one Skill to a directory the consumer names. Nothing puts a capability into `.kaal/`.

**Target:** `kaal init <package>` installs the capability into `.kaal/` as REQ18 says.

A declaration only: no status and no Case pointer.
