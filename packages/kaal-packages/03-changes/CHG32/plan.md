# PLAN - CHG32, the readiness record for PACKAGES 0.0.1-rc.0

## Intent

Kai (2026-12-13): bring PACKAGES to the same release decision point GUIDES reached, using the GUIDES path as the model (GUIDES CHG23, REQ17, TC85). This Change is the first step: the package keeps one living record of what stands between it and `0.0.1-rc.0`, and a Case compares that record with its sources. The record authorizes nothing. Each later step (the manifest, the evaluation, Pick and Pack, the demonstration, the tag, the publication) is its own decision.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-release-readiness-record.md) | `14-operations/release-readiness.md` dates from the CHG8 DO, is stale and is checked by nothing. | [REQ31](../../11-requirements/req31.md): a five-column record (item, state, release condition, source, kind), observed rows agree with their sources, decision rows carry evidence, and a demonstration row exists as a publication gate. |

Change Case: [TC81](gaps/GAP1-no-release-readiness-record.case.test.ts), RED until the DO. It adapts GUIDES' TC85 to PACKAGES' items. The DO promotes an enduring Case that verifies REQ31 (registered on its row in `requirements.md`); TC81 dies with the Change.

## What the DO does

Writes `14-operations/release-readiness.md` with these rows (state as observed on main at the DO):

| item | kind | state to record |
| --- | --- | --- |
| content on main | observed | CHG25 (TypeScript), CHG26 (common command contract), CHG28 (Ship receipt, Confirm), CHG30 (publisher correspondence), CHG31 (consumer AGENTS.md) |
| bundled dependencies | observed | `@kaihacksai/kaal-shares@0.0.1-rc.0` and `@kaihacksai/kaal-hosts@0.0.1-rc.2`, both bundled from vendored tarballs. SHARES is on npmjs at `0.0.1-rc.0`. **HOSTS `0.0.1-rc.2` is not on npmjs** (the registry holds `0.0.1-rc.1`); the delivered tarball carries it, so a consumer needs no registry resolution for it. Whether that is acceptable for rc.0 is the Owner's call (a decision row, see below). |
| private flag | observed | set today; CHG33 removes it |
| consumer AGENTS.md | observed | not declared today (Pick reports the advisory for PACKAGES itself); CHG34 declares it |
| Engineering | decision | rc.0 is a manual first publish; the publishing workflow and the CHG48 shim (#4932) serve rc.1 and later and the old Pick output |
| evaluation | decision | the BASS evaluation of the packed PACKAGES; not run; needs the Owner's go |
| Pick and Pack at main | decision | not run; builds the tarball and checks both digests; needs the Owner's go |
| consumer demonstration | decision | an independent fresh installation outside the development repository from the actual release tarball (both digests verified), exercising `help` and a representative PACKAGES check; a publication gate; demonstrated |
| release tag | decision | `@kaihacksai/kaal-packages@0.0.1-rc.0` on the artifact source commit, protected by the live tag ruleset; needs the Owner's go |
| first publish | decision | manual by Kai, rc.0 on the `next` dist-tag; the Owner's alone; needs the Owner's go |

It also updates the stale rows that CHG8 wrote; it changes no code. The decision on the bundled-HOSTS question is recorded as evidence when Kai gives it, never inferred.

## Needs and order

No block. CHG33 (the manifest) and CHG34 (the consumer AGENTS.md) are separate Changes; the record's `private flag` and `consumer AGENTS.md` rows are corrected by their DOs, and TC81 compares them with the manifest, so the two must agree in each DO.

## Scope

PLAN only. No Pick, Pack, tag or publication, no WIRE, ruleset or permission change, no version change.
