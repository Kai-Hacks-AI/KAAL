# Release readiness - SHARES 0.0.1-rc.0

A living record, not a PLAN and not a backlog. Shared gates are referenced, not copied. Deferred requirements do not block rc.0 when the delivered scope is coherent, verified and useful.

## Next npmjs version

`0.0.1-rc.0` on dist-tag `next`. The first publish is Kai's manual go.

## Delivered scope (on main)

Nothing on main yet. The CHG1 DO is in review: library, `kaal-shares` command, all target and gap Cases GREEN, and a packed local tarball installed in a fresh consumer and used (library import, `help`, `check`; `check` is `verify result` since CHG4). SHARES is usable from that verified local artifact before any npmjs publication.

## Planned rc.0 scope

- CHG1: the result contract (exit codes, envelope, inconclusive evidence, judgement without authority), a common help facility, a tiny library and `kaal-shares check`. PLAN: `02-changes/CHG1/plan.md`, requirements REQ1 to REQ7 and NFR1, gaps GAP1 to GAP8, RED Cases (all RED today).

- CHG2: the `kaal-shares` Agent Skill beside the library, with its eval definition and one recorded agent rehearsal (`20-learnings/rehearsals/RH1`), all four outcomes observed on the revised Skill.

- CHG3: the external eval of SHARES and of how other packages use it: definition `references/external-eval.json` in the Skill (moved there by CHG4), run spec `20-learnings/rehearsals/RH2/run-spec.json` with an allow-list of packed tarballs, commissioned externally. Findings are a signal, not a gate. RH1 re-recorded (261205-02) for the changed Skill digest.

- CHG4: the Skill carries its own command and library (`skills/kaal-shares/scripts`, `libs`; no `dist/` in the package), type declarations, `kaal-shares verify result` (one result on standard input, formerly `check`), `kaal-shares verify self` with the Cases the Skill ships, `selfCheckHelp()` and `interpretRun()`, and the external eval definition in `references/`. The release plan is `02-changes/CHG5`.

## Outstanding (not part of rc.0)

- Further shared conventions (for example diagnostics codes) only when two capabilities need them.
- Adoption by CONTROLS (#3988), GUARDS (#3983), TESTS (`verify`) and REVIEWS: their own Changes, after the SHARES DO; CONTROLS and GUARDS carry no local copy of the exit codes.

## Dependencies

- Runtime: none. SHARES is foundational and consumer-agnostic.
- Build and publication: PACKAGES (Pick and Pack, Ship and Confirm).

## Shared gates (see the owning capability)

| Gate | Owner | State for SHARES |
| --- | --- | --- |
| S Ship and Confirm | PACKAGES | Confirm PASS for `next` and `latest` (manual publication, 2026-12-11); the authorization defect below is not waived |
| T tag protection and operational tag creation | Engineering (Publisher declaration, ruleset, tag creation) | pending |
| G CI evidence | Engineering | to be referenced from Engineering's record |
| Publish go | Kai | authorization recorded after publication; defect not waived (see release record) |

## Publication status

Published on npmjs as `@kaihacksai/kaal-shares@0.0.1-rc.0`, manually by Kai. See the release record below. PACKAGES Confirm passed on 2026-12-11 (see Confirm).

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

### Publisher account (npmUser) declaration

The Owner declares the npm account that published rc.0: `npmUser` = `kaihacksai`. Kai's own words, 2026-12-09T22:40:06Z (message cmsg_01Rm7j7LZSnurdg3KFfnH5czWBhVKoL55CU6Dmh9r4N2yq): "kaihacksai / My only account". It is Kai's declaration, not something observed by this record. It completes the authorization of the exact tarball, which until now named no publisher account; it does not change the chronology above (authorization recorded after publication) and the defect stays unwaived. The authorization as a whole:

```json
{
  "name": "@kaihacksai/kaal-shares",
  "version": "0.0.1-rc.0",
  "integrity": "sha512-9hJ9RpwXIKMl5zgkXxSWfNrMtE2vsGnws5WooDBDxubfvHNArhlOj3tdQ8GGzRAG1FMv36yHEJwOjfzB/E7fxQ==",
  "tarballSha256": "6888600d4f24af2d76aeaa62b7f97a7d730754ed8fffdfc90a20c6177d01e501",
  "destination": "npmjs",
  "distTag": "next",
  "npmUser": "kaihacksai",
  "firstPublication": true
}
```

The Owner also declares `firstPublication: true` (Kai's own choice on the decision card "Declare firstPublication true in the SHARES rc.0 authorization for Confirm?", option "Yes, declare it", 2026-12-09T22:45:17Z). Kai's own words, 2026-12-09T22:45:47Z (message cmsg_01Rm7j7LZSnurdg3KFfnH5czHkkcrGhmWDXoVYipQafH5z): "Every 0.0.1-rc.0 is... but design", read as: every 0.0.1-rc.0 is a first, hand publication by design. It is his declaration, not an observation; the registry also holds `0.0.0-stage`, created 78 seconds before rc.0, which this record does not explain. Chronology and the unwaived defect are unchanged.

The registry's own record of the publishing user is for Confirm to read; this declaration is what Confirm compares it with.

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

### Confirm

PACKAGES re-ran Confirm on 2026-12-11 from a fresh Pack of the pinned source commit 68816c59. The reports are in `02-releases/0/0/1/rc.0/confirm.json`, verbatim: for `next` and for `latest`, execution COMPLETED, outcome PASS, `@kaihacksai/kaal-shares@0.0.1-rc.0` with integrity `sha512-9hJ9RpwX…B/E7fxQ==` (the value recorded above), `manualPublication: true`.

What this shows and what it does not: PACKAGES' own words are "manual publication: no Ship evidence; the declared firstPublication is the Owner's declaration, not independent proof, and no staging is claimed". Confirm is PACKAGES' observation of the registry, not proof of how the package was published. It does not waive the authorization-after-publication defect (authorization recorded 10:48:01Z, publication 10:33:08Z), and the CHG5 blocks are not changed by this record; their Cases say whether they are met.

### Observed registry state versus unconfirmed explanations

Observed: versions `0.0.0-stage` and `0.0.1-rc.0`; dist-tags `latest` and `next` both on `0.0.1-rc.0`. `0.0.0-stage` was created at 10:31:50Z, about 78 seconds before rc.0.

Not confirmed: why `0.0.0-stage` exists and why `latest` points at rc.0. Plausible explanations (a first-publication or staging path of npmjs; npmjs tagging the first stable-looking dist-tag as `latest`) are hypotheses and have not been checked against npmjs documentation or Kai. They are left as observed, not changed, and are not claimed as known behaviour.

Further observation, 2026-12-10 (public registry read, `npm view <package> time versions dist-tags`): the same `0.0.0-stage` exists on every KAAL package that is on npmjs. Its time equals the package `created` time to the millisecond: `kaal-shares` 2026-12-09T10:31:50.386Z, `kaal-hosts` 2026-12-08T18:38:38.083Z, `kaal-foundation` 2026-10-31T17:55:06.105Z, `kaal-guard` 2026-10-23T20:51:04.438Z. It appears in no dist-tag, and the October packages (long before any KAAL staging workflow) show it too. This fits the version being created with the package by npmjs and not by anything SHARES did. It is an observation, not npmjs documentation.

Owner decision, 2026-12-10T19:44:04Z (message cmsg_01Rm7j7LZSnurdg3KFfnH5czEj1VMxs8GkifDLmJQHD1Hi): the Owner accepts this explanation for operational closure, because the evidence is consistent across four packages, including packages that predate KAAL's staging workflow. The distinction stays: this is an accepted explanation, not documented npmjs behaviour, and it is not to be encoded as an assumption into PACKAGES or HOSTS. No further investigation and no registry intervention are needed. This does not close SHARES Confirm, nor the authorization chronology defect.

### Not done by this record

No registry change, tag, dist-tag edit or rc.1 work. The rc.1 scope (F1 and the retired-verb Case) stays in `01-backlog/backlog.md` and needs its own PLAN and the Owner's go.
