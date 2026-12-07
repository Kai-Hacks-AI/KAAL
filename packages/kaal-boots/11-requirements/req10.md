---
id: REQ10
guid: 45fd6e4a-f92c-4752-95ef-5f0ad1b6e2ec
---

# REQ10 - BOOTS help is answered through SHARES

`kaal help`, `kaal --help`, `kaal -h` and `kaal` without arguments are answered through the SHARES help convention, with the command descriptions that BOOTS owns (REQ8): exit 0, one identical text that names every BOOTS command with its usage and carries the SHARES exit-code and result contract as SHARES words it. BOOTS consumes `@kaihacksai/kaal-shares` as a bundled dependency, declared in `dependencies` and `bundleDependencies`, so the packed BOOTS carries it. The bundled copy is identical to the verified SHARES tarball that the source lockfile resolves in `vendor/`, and not merely a package of the same name. The delivered manifest needs only a version; it is not required to spell `file:`. The README, AGENTS.md and the Skill point to SHARES for the contract and do not restate it.
