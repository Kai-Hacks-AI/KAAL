# Release readiness - SHARES 0.0.1-rc.0

A pointer, not a record. The answer to "what does SHARES expect for rc.0, and where do we stand?" is derived from [CHG5](../02-changes/CHG5/plan.md): thirteen blocks, each with a Case that reads an Observer report. Run `kaal-tests verify` on a block Case for its state.

## Next npmjs version

`0.0.1-rc.0` on dist-tag `next`. The first publish is Kai's manual go. No authorization exists yet.

## Delivered scope (on main)

CHG1 to CHG3: the result contract, the `kaal-shares` command with `check` and `help`, the Skill with its eval and rehearsal, and the external eval definition. The executables still ship as `dist/cli.js` and `dist/index.js`, with no type declarations; CHG4 (executables in the Skill, type declarations) is planned on its own collector.

## Outstanding (not part of rc.0)

Further shared conventions (for example diagnostics codes) only when two capabilities need them. Adoption by other capabilities is their own Changes.

## Dependencies

Runtime: none. Build and publication: PACKAGES (Pick, Pack, Ship, Confirm), Engineering (tag protection, CI evidence).

## Release record (rc.0)

`@kaihacksai/kaal-shares@0.0.1-rc.0` is published on npmjs, manually by Kai. Read-only registry observation on 2026-12-09; this record changes nothing on the registry.

| Item | Observed |
| --- | --- |
| Published | 2026-12-09T10:33:08Z (first version `0.0.0-stage` created 10:31:50Z) |
| Tarball sha256 | `6888600d4f24af2d76aeaa62b7f97a7d730754ed8fffdfc90a20c6177d01e501` (`npm pack` from the registry, hashed locally) |
| Tarball integrity | `sha512-9hJ9RpwXIKMl5zgkXxSWfNrMtE2vsGnws5WooDBDxubfvHNArhlOj3tdQ8GGzRAG1FMv36yHEJwOjfzB/E7fxQ==` (as the registry reports it) |
| Evaluated artifact | Same digests as `20-learnings/rehearsals/RH3/pin.json` (sourceRevision 68816c59193a4180968bbf47dae97caf262ca202). The published tarball is the evaluated one. |
| Dist-tags | `latest` and `next` both on `0.0.1-rc.0` |
| Versions | `0.0.0-stage`, `0.0.1-rc.0` |

### Authorization (recorded after publication)

Chronology: the registry shows the publication at 2026-12-09T10:33:08Z. Kai's authorization of the exact tarball is recorded at 2026-12-09T10:48:01Z, about 15 minutes later (message cmsg_01Rm7j7LZSnurdg3KFfnH5czKnc1QYAvRtewxQuakvVERt: "its authorized"). So this record cannot show an authorization that preceded the publication; it records the Owner's authorization of the tarball as given after the fact. Whether an earlier authorization was given elsewhere is not evidenced here. The authorization does not widen: nothing beyond rc.0 is authorized (no rc.1, no registry, tag or dist-tag action). Publication itself is not disputed.

### Artifact identity

The tarball digests were recomputed from the registry download on 2026-12-09. SHA-256 `6888600d…e501` equals the RH3 pin. SHA-512 base64 recomputed with `openssl dgst -sha512 -binary | base64` is `9hJ9RpwXIKMl5zgkXxSWfNrMtE2vsGnws5WooDBDxubfvHNArhlOj3tdQ8GGzRAG1FMv36yHEJwOjfzB/E7fxQ==`: it contains `XIKMl5zgk`, equal to the registry value, to the pin and to the table above. A local report spelling `XIKMlzgk` does not match the artifact and is taken to be a transcription slip; it is not a second digest.

### Clean registry install and self-verification (observed)

In an empty directory, `npm i @kaihacksai/kaal-shares@0.0.1-rc.0` (version fixed, from the registry):

- `npm ls` shows `@kaihacksai/kaal-shares@0.0.1-rc.0`.
- `kaal-shares help` prints the usage and exit codes, exit 0.
- `kaal-shares verify self` returns `kaal-shares/result@1` with execution COMPLETED, outcome PASS, 4 Cases GREEN (all succeeded, complete true), exit 0.
- `kaal-shares verify result` on an input that is not a valid result exits 1 (a finding, not an execution error).
- `import('@kaihacksai/kaal-shares')` exposes SCHEMA, createResult, exitCodeOf, helpText, interpretRun, isHelpRequest, outcomeOfExit, problemsOf, selfCheckHelp, serialize.

This is a single observation by the author of the record on one machine, not an independent evaluation; the independent evaluation is RH3 on the same tarball digest.

### Confirm is outstanding

PACKAGES Confirm (independent retrieval and verification of version, integrity and availability, then the record in PACKAGES' form) has not been done. The observations above are an input to it, not a replacement. Gate S stays open until Confirm.

### Observed registry state versus unconfirmed explanations

Observed: versions `0.0.0-stage` and `0.0.1-rc.0`; dist-tags `latest` and `next` both on `0.0.1-rc.0`. `0.0.0-stage` was created at 10:31:50Z, about 78 seconds before rc.0.

Not confirmed: why `0.0.0-stage` exists and why `latest` points at rc.0. Plausible explanations (a first-publication or staging path of npmjs; npmjs tagging the first stable-looking dist-tag as `latest`) are hypotheses and have not been checked against npmjs documentation or Kai. They are left as observed, not changed, and are not claimed as known behaviour.

### Not done by this record

No registry change, tag, dist-tag edit or rc.1 work. The rc.1 scope (F1 and the retired-verb Case) stays in `01-backlog/backlog.md` and needs its own PLAN and the Owner's go.
