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

### Authorization

The Owner authorized the exact tarball above. Kai's own words, 2026-12-09T10:48:01Z (message cmsg_01Rm7j7LZSnurdg3KFfnH5czKnc1QYAvRtewxQuakvVERt): "its authorized". This record states that authorization and does not widen it. Nothing beyond rc.0 is authorized (no rc.1, no registry, tag or dist-tag action).

### Known first-publication npmjs behaviour (observed, left as is)

- `0.0.0-stage` exists because of the first-publication path. It is not a SHARES release.
- `latest` points at `0.0.1-rc.0` besides `next`, because npmjs tags the first published version `latest`.

### Not done by this record

No registry change, tag, dist-tag edit or rc.1 work. The rc.1 scope (F1 and the retired-verb Case) stays in `01-backlog/backlog.md` and needs its own PLAN and the Owner's go.
