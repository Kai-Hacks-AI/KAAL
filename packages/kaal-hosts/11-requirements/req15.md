---
id: REQ15
guid: c3c90247-1c63-4111-a374-cda0801d0caf
serves: [hosts/I2]
---

# REQ15 - HOSTS abstracts npmjs: view, fetch with a rehash, pack offline, stage

Kai (2026-12-08): HOSTS abstracts machinery that has no meaning of its own, and the npm registry and the npm program are such machinery, generic like GitHub. HOSTS decides no version, no tag name and no dist-tag and knows no Publisher and no release rule: the caller passes names, versions, files and tags. A Case that touches npmjs declares `hosts: abstraction: npmjs` and a `target` (REQ12); the run chooses the target through `HOSTS_TARGET_NPMJS`.

Four library functions, each returning HOSTS' own result (`outcome` PASS, FAIL or UNKNOWN, `diagnostics`, `detail`). What HOSTS cannot classify (an unreachable registry, an answer that is not what the registry says, an npm that cannot start or is too old) is UNKNOWN, never a guessed value.

- `viewPackage({ name, registry? })` reads what the registry holds: the versions, per version the integrity and the tarball address, the dist-tags and the publish times, as the registry states them. A package the registry answers with 404 is reported absent (`exists: false`); that is the only absence. Whether a version is staged is `null` (not exposed), a listed version is `published`. What else the document states publicly is REQ19.
- `fetchTarball({ name, version, file, registry?, expectedIntegrity? })` fetches the published tarball and hashes the bytes it received (sha512), never trusting the registry's figure. The file is written only when the computed digest agrees with every digest stated, the registry's (sha512 integrity and sha1 shasum, each when stated) and the caller's; a mismatch is FAIL with the computed and the stated digests, and no file is left. A tarball address on another origin than the registry is refused.
- `npmPack({ folder, destination })` packs a folder into a tarball offline with lifecycle scripts ignored, and returns the file name and the integrity npm computed, which HOSTS checks against its own hash of the file. npm 10.9.9 still runs a package's `prepare` script under `--ignore-scripts`, so a folder with a `prepare` script is refused (FAIL, nothing run) rather than packed with a script running.
- `stagePublish({ file, tag, registry? })` stages exactly the given file under the dist-tag the caller names; a call without a tag is refused (`HostsError` `TAG_REQUIRED`) and there is no default. It runs `npm stage publish` and nothing else (its structured result is REQ19): no code path runs `npm publish`. An npm older than 11.15.0 cannot stage, so the result is UNKNOWN and nothing is run. Approval of a staged version is not part of HOSTS.

The registry is a parameter (default `https://registry.npmjs.org`; plain `http` only to a loopback address), so a Case runs against a loopback double or the real one as the run chooses. HOSTS passes no credential on a command line and prints none.
