---
id: CHG14
guid: 7decde47-ac5f-4734-adc9-8964ecc70c3d
---

# PLAN - kaal-tests: the published SHARES dependency

## Why

Standing rule (Kai, 12-10): for any KAAL package publication, a HOSTS or SHARES dependency that is not on npmjs is a hard block, and a vendored or bundled tarball is no substitute. SHARES `0.0.1-rc.0` is on npmjs (`npm view @kaihacksai/kaal-shares dist-tags` on 12-12: latest and next both `0.0.1-rc.0`), so the substitute CHG7 adopted on 5 December ("replaced by the npmjs dependency when that lands") can go. kaal-guides and kaal-packages already consume the published version.

## Move: current to intended

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-published-shares.md) | `@kaihacksai/kaal-shares` is a dependency bundled from `vendor/kaihacksai-kaal-shares-0.0.1-rc.0.tgz`. | `package.json` depends on `@kaihacksai/kaal-shares` `0.0.1-rc.0` as an ordinary dependency, resolved from the npm registry in the lockfile; no `vendor/`, no `bundleDependencies`. |

Requirement [REQ21](../../11-requirements/REQ21.md) with its target Case TC706 beside it. Change Case TC707 (GAP1) lives only in this Change. Both are RED today by design. No block is needed: the lockfile resolution to the registry is the evidence that the supplier is published, and TC707 judges it.

## What the DO would do

- Replace the vendored tarball with the registry version in `package.json` and the lockfile, remove `bundleDependencies` and the `vendor/` folder.
- Revisit what the script does for SHARES at deployment (it copies the bundled package beside the installed script) and keep only what an ordinary installed dependency still needs.
- Keep every command, exit code and report unchanged. Existing Cases stay GREEN (regression). The consumer install test packs and installs offline; its fixture must supply the published tarball without network, which the DO settles.

## Needs (stated, not solved here)

An installed Skill copied alone, without the package's `node_modules`, no longer carries SHARES. Where a consumer copies a Skill out of a package (BOOTS install into `.kaal`) is BOOTS's and PACKAGES's to state; TESTS follows the same published-dependency convention as GUIDES and PACKAGES.

## Out of scope

`verify self` and `verify standard` (CHG15), the BASS eval definition (CHG16), any eval run, WIRE, ruleset or publication. No DO until this PLAN is approved; CHG13's DO is independent of it.
