---
id: REQ10
guid: 45fd6e4a-f92c-4752-95ef-5f0ad1b6e2ec
---

# REQ10 - BOOTS help is answered through SHARES

`kaal help`, `kaal --help`, `kaal -h` and `kaal` without arguments are answered through the SHARES help convention, with the command descriptions that BOOTS owns (REQ8): exit 0, one identical text that names every BOOTS command with its usage and carries the SHARES exit-code and result contract as SHARES words it. BOOTS consumes `@kaihacksai/kaal-shares` as a bundled dependency, declared in `dependencies` and `bundleDependencies`, so the packed BOOTS carries it. The bundled copy is identical, byte for byte, to the SHARES tarball that the source lockfile resolves from npmjs (REQ20), and not merely a package of the same name: the tarball the lockfile names is fetched and checked against the lockfile's integrity, and the bundled copy equals it. The delivered manifest needs only a version; it is not required to spell `file:`. The README, AGENTS.md and the Skill point to SHARES for the contract and do not restate it.
