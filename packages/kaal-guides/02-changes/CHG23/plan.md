## Intent

Kai (2026-12-13): after the Owner's acceptance of RH2, give the remaining path to GUIDES 0.0.1-rc.0 on npmjs. The first step is the readiness record every package keeps at `14-operations/release-readiness.md` (PACKAGES has one; GUIDES has none). Release readiness is not capability completeness: the record states, per item, what is on main, what is approved, installed or demonstrated, and what still needs the Owner's own go. This Change adds the record. It publishes nothing, wires nothing, runs nothing and changes no product code.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-release-readiness-record.md) | No readiness record. What stands between GUIDES and rc.0 is spread over PR threads. | [REQ17](../../11-requirements/req17.md): the package keeps `14-operations/release-readiness.md`, a living table of the rc.0 items with their state and release condition, derived from what is on main and never claiming more than main shows. |

## What the DO does

- **The record**, `14-operations/release-readiness.md`: a Markdown table with the columns *item*, *state*, *release condition* (approved, installed, demonstrated, or needs go), *source* and *kind*. Each row is either **observed** (a machine-observable state, checked by TC84 against its source) or **decision** (a human decision, recorded as evidence with a link, never inferred). The required items are named, not counted:
  - `content on main` (observed: CHG19 and CHG22 are retired on main, `retired.md` and the permanent Case TC83 exist);
  - `SHARES from npmjs` (observed: the lock file resolves `@kaihacksai/kaal-shares` from the npm registry, no `file:` or vendored tarball);
  - `private flag` (observed: the row says "set" or "not set" and TC84 compares it with `package.json`; it is verified against the manifest, not generated from it);
  - `RH2 acceptance` (decision: the Owner's acceptance comment on #5027, a bounded experiment, not publication authorization);
  - `verify kaal-guides red by design` (decision: the accepted red tests TC64's RH1 test, UNKNOWN TC46, TC47, TC55; not an rc.0 gate);
  - `Pick and Pack at main` (decision: needs the Owner's go);
  - `Engineering` (decision, recorded evidence from Engineering: no lanes row, WIRE or block for rc.0, since the first publish is manual and the publishing workflow serves rc.1 and later; `verify guides` already runs, WIRE #5036; whether Pick resolves once `private` is dropped is PACKAGES' call);
  - `first publish` (decision: manual by Kai, with the tag; the Owner's alone).
- Removing `private` is a separate small Change after this one.
- **The Release object is excluded from this Change.** It stays a separate roadmap step, to be planned when the Owner asks for it.
- Nothing else: no publication, no WIRE.

## Not this Change

No publication, WIRE, ruleset, Pick, Pack, evaluation or run. `verify kaal-guides` stays red by design; no RED or UNKNOWN is waived. The rc.1 evaluation standard is the backlog item, not this Change.

## Block

None. RH2 acceptance is recorded on #5027 and the evidence is on its branch.

## Test Cases

**TC84 (GAP1)** is the gap Case: RED today, `14-operations/release-readiness.md` does not exist. It checks that the record exists, that every required item above is present by name, each with a state, a release condition and a kind; that each observed row agrees with its source (`package.json` for the private flag, the lock file for SHARES, the retired Change and TC83 for the content); and that each decision row carries recorded evidence (a link or reference), so a decision is never inferred. Missing required item, missing evidence or a disagreeing observed row fails it.

**ACT** retires TC84 with the Change (`retired.md`, its file removed) and leaves a permanent Case in `11-requirements/test-cases/` that verifies REQ17 with the same assertions, as CHG22 did with TC83; REQ17 links only that permanent Case, never TC84.

## Scope

GUIDES only. REQ17 is new.

## Amendment 1: TC84 compares the recorded states with their sources (CPO review of the DO #5067)

The CPO read the DO and found that TC84 as planned checks the underlying evidence (the lock file, `package.json`, the retired CHG22, TC83) but not the **recorded state text** of the observed rows against it. A record could keep a stale state while the sources move, and the permanent Case that replaces TC84 at ACT would inherit that weakness. The PLAN said the observed rows "agree with their sources"; this amendment makes the Case say it.

TC84's observed-row test is extended by the DO, and the permanent Case inherits the same assertions:

- **SHARES from npmjs**: the recorded state names the exact version that `package-lock.json` resolves for `@kaihacksai/kaal-shares` and says it comes from the registry; a version in the record that differs from the lock fails.
- **content on main**: the recorded state names CHG19 and CHG22, and every Change it names is observed on main: CHG22's `retired.md` lists its Cases, TC83 exists as a permanent Case, and CHG19's RH2 definition (`20-learnings/rehearsals/RH2/evals.json`) exists.
- **private flag**: unchanged (the recorded "set" or "not set" is compared with `package.json`).
- **Decision rows**: unchanged; a reference shows the decision is recorded, not that it is valid.

The Case change goes first in this amendment, then in the DO: the DO makes TC84's added assertions pass by correcting the record where it disagrees.

## Amendment 2: the publication gate names an independent consumer demonstration (Owner, 2026-12-13)

The Owner agreed to add an independent consumer demonstration to the publication gate: before publication, GUIDES must be shown to work **outside the development repository**, from the actual release tarball (the one Pick and Pack build, both digests verified) and the **published** `@kaihacksai/kaal-shares`, in a fresh consumer installation, as TESTS CHG14 did. The record gains one required item, **`consumer demonstration`** (a decision row, release condition `demonstrated`, needs go; its evidence is a link or reference to the demonstration, never inferred). TC84's required list gains the same name and kind, and the permanent Case that replaces TC84 at ACT inherits it. Today the row states that the demonstration has not run, and the record claims nothing more. The demonstration itself is a later step on its own authorization: it is not run by this Change.
