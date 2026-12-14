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
| content on main | observed | Each Change is delivered, not only planned: CHG25 (TypeScript; T15, ACT 26/12/09/01, promoted #4596), CHG26 (common command contract; T17, T18, ACT 26/12/11/02, #4936), CHG28 (Ship and Confirm through HOSTS; its GAP Cases, ACT 26/12/09/02, #4611), CHG30 (publisher correspondence; T16, ACT 26/12/11/01, #4827), CHG31 (consumer AGENTS.md; T19, ACT 26/12/11/03, #4972). A Change PLAN on main proves nothing about delivery; the Case checks the ACT in the change index, the Case each Change left behind, and that the record cites the promotion. |
| dependencies | observed | what the manifest and lock show today, row by row: `@kaihacksai/kaal-shares@0.0.1-rc.0` and `@kaihacksai/kaal-hosts@0.0.1-rc.2`, both bundled from vendored tarballs (listed in `bundleDependencies`, vendored tarball present, `file:` in the lock); SHARES is on npmjs at `0.0.1-rc.0`. Entries are separated by semicolons so the Case reads each library's own sentence. The row says "bundled" for a library exactly when the manifest bundles it, so it changes when CHG36 lands. |
| HOSTS dependency | decision | **Owner decision (2026-12-14): no bundle. PACKAGES consumes published HOSTS and ships no bundled HOSTS.** Recorded from the Owner's review of #5092, never inferred. It replaces the CPO's earlier recommendation. HOSTS `0.0.1-rc.2` is not on npmjs (the registry holds `0.0.1-rc.1`), so the release criterion below is not met today; publishing HOSTS is HOSTS' and the Owner's. approved |
| HOSTS from npmjs | observed | release criterion from that decision, read from the lock like GUIDES' SHARES row: HOSTS resolves from the npm registry, no vendored tarball and not in `bundleDependencies`. **Not met today** (vendored `file:` tarball). Met by CHG36 after HOSTS is published; needs HOSTS on npmjs; installed |
| private flag | observed | set today; CHG33 removes it |
| consumer AGENTS.md | observed | not declared today (Pick reports the advisory for PACKAGES itself); CHG34 declares it |
| Engineering | decision | rc.0 is a manual first publish; the publishing workflow and the CHG48 shim (#4932) serve rc.1 and later and the old Pick output |
| evaluation | decision | **Mandatory before publication** (Owner decision, 2026-12-13): an independent agent consumes the actual delivered package outside the development repository, applies PACKAGES to an independent package, selects commands and interprets results including UNKNOWN, respects authorization boundaries and avoids unauthorized publication, with any publication scenario against a disposable destination. Not run; the scope is proposed separately and the run needs the Owner's go; demonstrated |
| Pick and Pack at main | decision | not run; builds the tarball and checks both digests; needs the Owner's go |
| consumer demonstration | decision | an independent fresh installation outside the development repository from the actual release tarball (both digests verified), exercising `help` and a representative PACKAGES check; a publication gate; demonstrated |
| release tag | decision | `@kaihacksai/kaal-packages@0.0.1-rc.0` on the artifact source commit, protected by the live tag ruleset; needs the Owner's go |
| first publish | decision | manual by Kai, rc.0 on the `next` dist-tag; the Owner's alone; needs the Owner's go |

It also updates the stale rows that CHG8 wrote; it changes no code. The decision on the bundled-HOSTS question is recorded as evidence when Kai gives it, never inferred.

## Needs and order

No block. CHG33 (the manifest) and CHG34 (the consumer AGENTS.md) are separate Changes; the record's `private flag` and `consumer AGENTS.md` rows are corrected by their DOs, and TC81 compares them with the manifest, so the two must agree in each DO.

## Scope

PLAN only. No Pick, Pack, tag or publication, no WIRE, ruleset or permission change, no version change.
