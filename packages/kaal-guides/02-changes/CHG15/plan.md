# PLAN - GUIDES 0.0.1-rc.0 can go to npmjs: it uses the published SHARES, and its blocks are met first

## Intent

Kai (2026-12-10): GUIDES is allowed toward npmjs, because he will use `kaal-guides` in other repositories. It uses the **published** SHARES, not the vendored tarball, and its own eval **must run before rc.0**. This Change is the rc.0 readiness PLAN: it states what the package has to be, and it blocks the DO on the three things that are not GUIDES' to claim today. Publication stays the Owner's separate go; nothing here publishes, wires, configures a trusted publisher or runs an eval.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-bundled-shares.md) | `package.json` lists `@kaihacksai/kaal-shares` as a dependency and also in `bundleDependencies`, and `vendor/` holds a SHARES tarball that the install uses. | [REQ13](../../11-requirements/req13.md): SHARES is a plain dependency at an exact version that exists on npmjs; no `bundleDependencies`, no vendored tarball. |

Not a gap, and not done here: `"private": true` stays until the Owner's publication go. Removing it is one line in the release PR, not a Case.

## Blocks (the DO starts when all three are met)

BLK1 is already met: SHARES `0.0.1-rc.0` has been on npmjs since 2026-12-09 (registry packument read 2026-12-10: versions `0.0.0-stage` and `0.0.1-rc.0`, dist-tags `latest` and `next` on `0.0.1-rc.0`; TC55 is GREEN on it). It stays as a Case so the dependency is evidence, not memory. The DO pins `@kaihacksai/kaal-shares@0.0.1-rc.0` as a plain dependency. BLK2 and BLK3 are open.

| Block | Need | Role | What the Case reads |
| --- | --- | --- | --- |
| [BLK1](blocks/BLK1-shares-on-npmjs.md) | `@kaihacksai/kaal-shares@0.0.1-rc.0` exists on npmjs, with the authoritative type declarations | SHARES (published by the Owner) | a supplied registry packument for the package; no packument is UNKNOWN |
| [BLK2](blocks/BLK2-guides-eval-run.md) | GUIDES' own eval has run, and its run record conforms to the eval standard | GUIDES eval Change, run by the evaluator the Owner chooses | `kaal-guides verify eval` on the supplied eval folder: PASS means structure and evidence conform, no run is UNKNOWN |
| [BLK3](blocks/BLK3-verify-self.md) | `kaal-guides verify self` exists and passes | GUIDES CHG8 | the built command's `verify self`: not yet a command is UNKNOWN |

All three Cases read supplied or durable facts and never launch what they depend on. They are not bound to a commit. Missing or unreadable evidence is UNKNOWN, a contradiction is RED.

## Dependencies that are not blocks

- BLK2 uses `verify eval`, the eval standard (CHG9, on collector `kaal/engineering/kaal-guides-eval-collector`). It has to be on main before the Case can drive it; until then the Case is UNKNOWN. Promoting owns that promotion.
- BLK2 itself needs a **GUIDES eval Change** (proposed as CHG16: the definition, pilot and `kaal/eval/guides` PR), then a DO that the eval agent runs, then the evidence review by the CPO. The evaluator is the Owner's choice and is not asked. No eval is authorised to run until that DO.
- BLK3 is CHG8's PLAN, written next.

## What the DO does (when the blocks are met)

- Makes SHARES a plain dependency at the published version, drops `bundleDependencies` and `vendor/`, refreshes the lockfile from the registry, and keeps the Cases green.
- Removes the local `shares.d.ts` if, and only if, the published SHARES carries the authoritative declarations and strict compilation is demonstrated. If it does not, the DO keeps the declarations and says so; rc.1 stays gated (Owner disposition, 2026-12-08).
- Adds the permanent requirement Case for REQ13 and produces the packed artifact with its integrity (sha512) as the input to the release record.
- Does not remove `private`, publish, tag or configure npmjs.

## After the DO (not this Change)

The release record at `02-releases/0/0/1/rc.0/`, the Owner's `authorization.json` and the manual first publication, as CHG11's runbook states. Each needs the Owner's go.

## Cases

TC54 (GAP1) reads `package.json` and the `vendor/` folder; RED today. TC55 to TC57 are the block Cases for BLK1 to BLK3.

## Scope

GUIDES only. No WIRE, ruleset, publication, trusted-publisher configuration or eval run.
