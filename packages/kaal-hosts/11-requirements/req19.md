---
id: REQ19
guid: 4f4c72da-be4b-4477-bf09-05b92060956c
serves: [hosts/I2]
---

# REQ19 - HOSTS reports what npmjs shows publicly and what a stage publish returns

This extends REQ15. HOSTS stays generic: the caller passes a package name, a registry, a file and a tag, and compares what HOSTS returns with its own declaration. HOSTS decides what agrees with nothing, and reads no credential.

- **Public observations.** `viewPackage` reports, per version and exactly as the package document states it: `stub` (whether the document marks the version a placeholder), `npmUser` (the `_npmUser` name), `trustedPublisher` (`id` and `oidcConfigId`), `approver` (as stated, an object with the approver's name and email, from `_npmUser`) and `attestations` (whether the version states any). A field the document does not state is `null` (not stated); it is never `false` and never an inferred "not configured". These are observations of the published version. Successful staging shows npmjs accepted an identity for that operation; it does not show the trusted-publisher configuration, which is not public.
- **Structured stage result.** `stagePublish` returns, on success and on refusal, the stage id npm printed (`stageId`, `null` when none), the package `name` and `version` read from the tarball's own `package/package.json`, the `tag`, the sha512 `fileIntegrity` HOSTS computed from the file (npm's own integrity line is masked in CI logs), the npm version, the exit code and the raw stdout and stderr. A success (exit 0) that printed no stage id HOSTS can read is UNKNOWN (`stage-id-unrecognised`) with the raw output kept; a refusal is FAIL with a `null` stage id. A file that is not a readable package tarball is UNKNOWN (`tarball-unreadable`) and npm is not run. The stage id is read from npm's line `staged with id <uuid>`, as recorded from a real staging run (project memory `npmjs-staging-oidc-facts`, 2026-12-09); any other shape is not guessed. Where the package document carries the fields was settled from real public documents recorded 2026-12-09 (`fixtures-npmjs/recorded-packuments.ts`: `@kaihacksai/khai-cvi` for an approved staged version, `@kaihacksai/kaal-hosts` for the `0.0.0-stage` placeholder): `stub: true` on the version object, and `trustedPublisher` and `approver` inside `_npmUser`. Those documents carry no attestations; `dist.signatures` is the registry signature, not an attestation.
- Nothing else changes: `stagePublish` still runs only `npm stage publish`, a tag is still required, no credential is passed on a command line or printed.

Proven by TC89 on Linux, Windows and macOS against the loopback registry and the fake npm (REQ12 target selection). REQ15's description of the `stagePublish` result is superseded by this one.
