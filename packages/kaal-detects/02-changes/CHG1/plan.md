# PLAN - kaal-detects rc0: the concept of a Defect and of hotfix work

## Why

Two real Defects, BUG1 (cross-spawn, draft PR #4145) and BUG2 (minimatch, draft PR #4144), exist as plain files in `engineering/.kaal/15-defects/` in an interim format. They show what a Defect needs: a record with id and guid, a known-red list, declared elements that may name Cases and root files, and a Case that verifies the Defect guid. The hotfix lane (`hotfixing`) needs to know what may enter it, and that knowledge must not live in a ruleset or in Engineering alone ("works for any customer: package"). It mirrors publishing: PACKAGES owns the concept of a release tag and Engineering holds the ruleset specifics. Here DETECTS owns the Defect and hotfix concept; Engineering holds the specifics of the `00 - hotfixing` ruleset.

## What

A format, three small library functions and a read-only command; nothing executes and nothing judges.

- **Record** ([REQ1](11-requirements/REQ1.md)): `15-defects/BUG<n>/BUG<n>-<slug>.md`, frontmatter `id`, `guid`, `declares`. No status, owner, solution or `verifiedBy`. The relationship stays Case, verifies, Defect guid.
- **Ids** ([REQ2](11-requirements/REQ2.md)): `BUG<n>`; `nextId`.
- **Known-red list** ([REQ3](11-requirements/REQ3.md)): `known-red.json` `{ defect, cases }`. The ratchet (entries only removed) is judged by CONTROLS from two lists.
- **Declared elements** ([REQ4](11-requirements/REQ4.md)): explicit paths that may name Cases and root files (BUG1 declares `hosting/T174`, `hosting/T83` and `package-lock.json`). No wildcards.
- **List** ([REQ5](11-requirements/REQ5.md)): `kaal-detects list <folder>` returns a SHARES result with every Defect and its known-red Cases; any unreadable record is UNKNOWN (exit 2) and named.
- **Hotfix concept** ([REQ6](11-requirements/REQ6.md)): hotfix work (admission) closes exactly one Defect; other entry kinds, such as flow-down of landed content, are consumer policy. The Defect is recorded and its RED demonstrated on the state before the fix, with storage and delivery sequence left to the consumer (DETECTS owns the evidence relationship Case, verifies, Defect); the change touches only declared elements and removes known-red entries (adds none); it travels alone. A hotfix entry must protect three things: a Defect is recorded with RED demonstrated before the fix, the change is inside its declared elements, nothing else travels. Independent of consumer branch names (Engineering owns branch policy). The change is compared as content: differing elements of base and head must be a subset of the declared elements (granular, `path#element`), an unidentifiable element is UNKNOWN, a wanted change is proven by the verifying Case going RED to GREEN, and closure rests on that GREEN evidence, not on known-red removal alone. The Defect states its `side` (content, what is moved, or machinery, what is moving) at triage; a mismatch with where the differing elements are is not PASS and an unknown side is UNKNOWN. Stated in `help` and the Skill, never as rule file, ruleset, check or branch names.
- **Skill** ([REQ8](11-requirements/REQ8.md)): the Skill conveys the concept and ships an eval definition; effectiveness is evidenced by an eval run (REVIEWS, GUIDES), not by the Case.
- **Independence** ([REQ7](11-requirements/REQ7.md)), **determinism** ([NFR1](11-requirements/NFR1.md)).

Learned from BUG1 and BUG2: the range check (`inRange` over `>= a, < b`) is duplicated in both Cases. Advisory data is dependency-specific consumer content, so it stays beside the Defect and outside DETECTS; the duplicated helper is a candidate for a generic supplier, recorded as an open question, not scope.

## Where

`packages/kaal-detects`: `02-changes/CHG1` holds the intent, requirements, gaps, block and Cases. The DO adds `13-source`, `package.json` (`@kaihacksai/kaal-detects`, `0.0.1-rc.0`, tag `next`, `kaalBuild`, `kaal-detects` bin), the Skill (BASS order: AGENTS.md, then the Skill, then scripts) and release readiness. The only dependency is SHARES, bundled until published.

## Requirements, gaps and Cases

Each requirement has one gap and one target Case that reaches DETECTS only through the built entry. All are RED today because the package does not exist. A gap is open while its Case is RED.

| Requirement | Gap | Case |
|---|---|---|
| REQ1 | GAP1 | TC801 |
| REQ2 | GAP2 | TC802 |
| REQ3 | GAP3 | TC803 |
| REQ4 | GAP4 | TC804 |
| REQ5 | GAP5 | TC805 |
| REQ6 | GAP6 | TC806 |
| REQ7 | GAP7 | TC807 |
| NFR1 | GAP8 | TC808 |
| REQ8 | GAP9 | TC809 |

Judging the content comparison, the side check and the GREEN-evidence closure is CONTROLS' (`KAAL controls - hotfix`); observing the Cases is TESTS'. The machinery side needs its own place to look (where what is moving is inventoried); DETECTS names the need and no owner.

Block: [BLK1](blocks/BLK1-shares-on-main.md), SHARES on main (GREEN; TC810). Case ids TC801 to TC810 are provisional until the Case id owner confirms the block is free.

## Needs of other owners (needs only)

- **Engineering (consumer, ruleset `00 - hotfixing`, CHG7 #4146):** the ruleset enforces the three protections of REQ6 by its own means. It needs a required check that carries the entry guard; the check name follows its function owner (CONTROLS judges scope and ratchet: `KAAL controls - hotfix`), wired by Engineering, existing only once CONTROLS supplies the judgement. DETECTS supplies only the reading (`list`). Engineering keeps instances under `engineering/.kaal/15-defects/` and the hotfix rule file, and converts BUG1 and BUG2 to this format at DO.
- **CONTROLS:** judge ratchet (known-red only shrinks) and scope (changed paths inside `declares`) from DETECTS's list and the change.
- **TESTS:** observe the verifying Cases. **PACKAGES:** the `15-defects` folder and the declared build. **SHARES:** the result contract.

## Out of scope

Executing Cases, judging, any ruleset, workflow, WIRE or publication (each needs Kai's go), advisory data and range checks, retros (held), migration of legacy `kaal-defect`.
