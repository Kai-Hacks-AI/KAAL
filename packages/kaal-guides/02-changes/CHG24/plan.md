## Intent

Kai (2026-12-13): the path to GUIDES 0.0.1-rc.0 on npmjs has the decision "remove `private: true`", one decision at a time. The Owner raised it through PDCA with the go "Good, go". This Change makes the manifest publishable and nothing more: it does not run Pick or Pack, does not run the consumer demonstration, does not tag and does not publish. Each of those is its own decision.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-manifest-not-publishable.md) | `package.json` says `"private": true` and carries no publication metadata. Pick reports `visibility: private`. | [REQ18](../../11-requirements/req18.md): the manifest of a package that publishes is publishable: no `private`, `publishConfig.access` is `public`, and `repository` (with `directory` `packages/kaal-guides`), `homepage` and `bugs` point at the repository, as on the packages already on npmjs (SHARES, BOOTS, HOSTS). Pick reports `visibility: public`. |

## What the DO does

- Edits `package.json`: removes `private`, adds `publishConfig: { access: "public" }`, `repository`, `homepage`, `bugs`. Nothing else in the manifest changes (name, version `0.0.1-rc.0`, `files`, `bin`, `engines`, `dependencies`, `kaalBuild`).
- **The digests change.** Pick lists `package.json` among the delivered files, so the content and tarball digests pinned in RH2 no longer describe main. That is expected and is not a re-pin of the evaluation: RH2 ran on the earlier artifact and its evidence stays as recorded. The Pack evidence for publication is made later at the named main commit, with both digests verified, as its own decision.
- If the readiness record (CHG23) is on main when the DO starts, its `private flag` row is updated to "not set" in the same DO; TC85 compares it with `package.json`, so the two must agree. If not yet on main, the DO leaves the record alone and the row is corrected when it lands.

## Not this Change

No Pick, Pack, demonstration, tag or publication, no WIRE, no registry or trusted-publisher configuration, no version change. `verify kaal-guides` stays red by design (TC64's RH1 test, UNKNOWN TC46, TC47, TC55).

## Block

None for the PLAN. Whether Pick resolves once `private` is dropped is PACKAGES' call; the DO shows Pick's verdict on the new manifest (`ready-to-pack`, `visibility: public`) as evidence and does not change PACKAGES.

## Test Cases

**TC86 (GAP1)** is the gap Case: RED today (the manifest is private, no `publishConfig`, no `repository`, `homepage` or `bugs`). It reads `package.json` only and checks the five properties and that `name` and `version` are unchanged.

## Scope

GUIDES only. REQ18 is new.
