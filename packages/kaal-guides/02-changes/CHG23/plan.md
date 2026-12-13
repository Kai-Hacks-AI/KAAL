## Intent

Kai (2026-12-13): after the Owner's acceptance of RH2, give the remaining path to GUIDES 0.0.1-rc.0 on npmjs. The first step is the readiness record every package keeps at `14-operations/release-readiness.md` (PACKAGES has one; GUIDES has none). Release readiness is not capability completeness: the record states, per item, what is on main, what is approved, installed or demonstrated, and what still needs the Owner's own go. This Change adds the record. It publishes nothing, wires nothing, runs nothing and changes no product code.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-release-readiness-record.md) | No readiness record. What stands between GUIDES and rc.0 is spread over PR threads. | [REQ17](../../11-requirements/req17.md): the package keeps `14-operations/release-readiness.md`, a living table of the rc.0 items with their state and release condition, derived from what is on main and never claiming more than main shows. |

## What the DO does

- **The record**, `14-operations/release-readiness.md` (a Markdown table, one row per item: item, state, release condition approved / installed / demonstrated, who decides). Rows: the package content on main (CHG19, CHG22); RH2 accepted as bounded evidence by the Owner (not publication authorization); `@kaihacksai/kaal-shares` consumed from npmjs (`0.0.1-rc.0`, resolved in the lock file, no vendored tarball); `verify kaal-guides` red by design (TC64's RH1 test, UNKNOWN TC46, TC47, TC55) and not an rc.0 gate; `private: true` still set; Pick and Pack at main needs the Owner's go; Engineering: no lanes row, WIRE or block is needed for rc.0 (the first publish is manual, so Pick and Pack at main run without the publishing workflow, which serves rc.1 and later; `verify guides` already runs, WIRE #5036), and whether Pick resolves once `private` is dropped is PACKAGES' call; protected release tag and manual first publish by Kai (publication is the Owner's alone; no automation before rc.1).
- **The `private` row is derived**: it says "set" exactly when `package.json` says `"private": true`, and TC84 reads both, so the record cannot go stale on that point. Removing `private` is a separate small Change after this one.
- Nothing else: no Release object (a later step if the Owner wants one), no publication, no WIRE.

## Not this Change

No publication, WIRE, ruleset, Pick, Pack, evaluation or run. `verify kaal-guides` stays red by design; no RED or UNKNOWN is waived. The rc.1 evaluation standard is the backlog item, not this Change.

## Block

None. RH2 acceptance is recorded on #5027 and the evidence is on its branch.

## Test Cases

**TC84 (GAP1)** is the gap Case: RED today, `14-operations/release-readiness.md` does not exist. It checks that the record exists, that each required item is a row of the table with a state and a release condition (one of approved, installed, demonstrated, or "needs go"), and that its `private` row agrees with `package.json`.

**ACT** retires TC84 with the Change (`retired.md`, its file removed) and leaves a permanent Case in `11-requirements/test-cases/` that verifies REQ17 with the same assertions, as CHG22 did with TC83; REQ17 links only that permanent Case, never TC84.

## Scope

GUIDES only. REQ17 is new.
