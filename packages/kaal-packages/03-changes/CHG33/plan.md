# PLAN - CHG33, PACKAGES makes its manifest publishable

## Intent

Kai (2026-12-13): the path to PACKAGES `0.0.1-rc.0` on npmjs has the decision "remove `private: true`", as GUIDES CHG24 did. This Change makes the manifest publishable and nothing more: it does not run Pick or Pack, does not run the demonstration, does not tag and does not publish. Each of those is its own decision.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-manifest-not-publishable.md) | `package.json` says `"private": true` and carries no publication metadata. Pick reports `visibility: private` for PACKAGES itself. | [REQ32](../../11-requirements/req32.md): no `private`, `publishConfig.access` is `public`, and `repository` (with `directory` `packages/kaal-packages`), `homepage` and `bugs` point at the repository, as on SHARES, BOOTS and HOSTS. Pick reports `visibility: public`. |

Change Case: [TC82](gaps/GAP1-manifest-not-publishable.case.test.ts), RED today. It reads `package.json` only. The DO promotes an enduring Case that verifies REQ32; TC82 dies with the Change.

## What the DO does

- Edits `package.json`: removes `private`, adds `publishConfig: { access: "public" }`, `repository`, `homepage`, `bugs`. Nothing else changes (name, version `0.0.1-rc.0`, `files`, `bin`, `exports`, `engines`, `dependencies`, `bundleDependencies`, `kaalBuild`).
- Updates the `private flag` row of the readiness record (CHG32) to "not set" if that record is on main when the DO starts; TC81 compares it with `package.json`. If not, the row is corrected when the record lands.
- The digests Pick reports change, because `package.json` is a delivered file. No earlier evidence pins them.
- Shows Pick's verdict on the new manifest (`ready-to-pack`, `visibility: public`) as evidence. It does not change Pick.

## Needs and order

No block. Independent of CHG32 and CHG34; any order of the three DOs is valid.

## Scope

PLAN only. No Pick, Pack, demonstration, tag or publication, no WIRE, ruleset or permission change, no version change.
