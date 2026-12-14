# PLAN - CHG36, PACKAGES consumes published dependencies

## Intent

Owner decision (2026-12-14): no bundle; consume published dependencies; HOSTS rc.2 precedes PACKAGES rc.0. A package published on npmjs depends on published packages. PACKAGES today vendors and bundles both KAAL libraries it uses (the pattern of `14-operations/shares-dependency.md` and `hosts-dependency.md`, written for the time before they were published). This Change replaces that with ordinary registry dependencies and makes the readiness criterion `HOSTS from npmjs` of the record (CHG32) true. The internal dependency policy is unchanged: HOSTS and SHARES only.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-shares-from-the-registry.md) | SHARES `0.0.1-rc.0` is published but vendored and bundled. | [REQ35](../../11-requirements/req35.md): resolved from the registry, nothing vendored or bundled. |
| [GAP2](gaps/GAP2-hosts-from-the-registry.md) | HOSTS `0.0.1-rc.2` is vendored and bundled; npmjs carries rc.1 only. | Same, once HOSTS publishes the declared version (BLK1). |

Change Cases: [TC87](gaps/GAP-registry.case.test.ts) (both gaps; RED today; reads `package.json`, the lock and the folder), and the block Case [TC88](blocks/BLK1-hosts-published.case.test.ts) (reads a supplied registry view; UNKNOWN without one). The DO promotes an enduring Case that verifies REQ35 (registered on its row in `requirements.md`).

## What follows from the precedent on main

GUIDES already declares `@kaihacksai/kaal-shares@0.0.1-rc.0` as a plain dependency with no bundling, and Pick returns `ready-to-pack` for it: Pick keeps such a dependency in the delivered `package.json` and the consumer's install resolves it. REQ17 governs a dependency the package *bundles*; a published, unbundled dependency is outside it, so REQ17 is not changed. A Skill copied alone, without its package, does not carry an unbundled dependency: that is the stated consequence of the decision.

## What the DO does

- `package.json`: SHARES and HOSTS by published version in `dependencies`; `bundleDependencies` keeps only the compiler toolchain (`typescript`, `@types/node`), which is not a KAAL library.
- Deletes `vendor/` and the lock's `file:` entries; refreshes the lock so each resolves from the registry (`npm install` against the registry).
- Replaces `14-operations/shares-dependency.md` and `hosts-dependency.md` with one note: the policy, the published versions, and how to move to a newer version (new published version, refresh the lock).
- Removes `shares-stopgap.d.ts` only if the published SHARES now ships its declarations; otherwise it stays and says why.
- The record (CHG32) rows `dependencies` and `HOSTS from npmjs` change to the new truth in the same DO; TC81 compares them with the manifest and the lock.

## Cases that change (stated here so the DO needs no surprise)

Existing Cases that assume the bundled shape: TC30 (the installed PACKAGES carries its KAAL libraries bundled by plain version), TC6 (PACKAGES is the sole installed KAAL package: with registry dependencies, `npm ls` also lists SHARES and HOSTS), TC31, the fixtures that install the tool tarball into a consumer (they now resolve the libraries from the registry, so the e2e setup needs network access). Their new text is its own narrow PLAN amendment, with the Cases in the diff, before the DO starts. Nothing here weakens an acceptance criterion: the same facts are asserted for the new shape.

## Needs and order

BLK1 HOSTS: the declared version is published. The version is whatever HOSTS publishes as rc.2; the source commit of rc.2 is the Owner's decision with HOSTS. GAP1 alone could be built now, but the Change is one DO (no partial DO); if the Owner prefers SHARES first, it becomes its own small Change.

## Scope

PLAN only. No Pick, Pack, tag or publication, no WIRE, ruleset or permission change, no version change of PACKAGES.
