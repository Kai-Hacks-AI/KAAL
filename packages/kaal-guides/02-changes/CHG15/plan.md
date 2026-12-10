# PLAN - GUIDES 0.0.1-rc.0 can go to npmjs: it uses the published SHARES now, the eval and verify self gate the publication

## Intent

Kai (2026-12-10): GUIDES is allowed toward npmjs, because he will use `kaal-guides` in other repositories. It uses the **published** SHARES, not the vendored tarball, and its own eval **must run before rc.0**. This Change is the rc.0 readiness PLAN: it states what the package has to be, and it separates what blocks the DO (the published SHARES, already met) from what blocks only the publication (the eval run and `verify self`). Publication stays the Owner's separate go; nothing here publishes, wires, configures a trusted publisher or runs an eval.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-bundled-shares.md) | `package.json` lists `@kaihacksai/kaal-shares` as a dependency and also in `bundleDependencies`, and `vendor/` holds a SHARES tarball that the install uses. | [REQ13](../../11-requirements/req13.md): SHARES is a plain dependency at an exact version that exists on npmjs; no `bundleDependencies`, no vendored tarball. |

Not a gap, and not done here: `"private": true` stays until the Owner's publication go. Removing it is one line in the release PR, not a Case.

## What blocks the DO, and what blocks only the publication

Two different things, kept apart (CPO review of this PLAN):

- **DO prerequisite (a block).** Only [BLK1](blocks/BLK1-shares-on-npmjs.md): the published SHARES resolves from npmjs. It is already met (see below), so **SHARES adoption proceeds now**, ahead of the eval and `verify self`.
- **Publication prerequisites (release gates, not blocks).** The GUIDES eval run and `verify self` do not stop any DO: they stop the Owner's publication go. They are stated here as needs and become release Cases next to the release, in the place RELEASES CHG2 defines (`02-releases/0/0/1/rc.0/release.test.ts`, run by `test:releases`), written by the release-record step. GUIDES does not invent a second mechanism, and they do not sit in `test:changes` or `test:source`, so they never turn the package's own Cases red.

### BLK1 is already met, and shown by an actual resolution

SHARES `0.0.1-rc.0` has been on npmjs since 2026-12-09. Read on 2026-12-10: the registry packument lists `0.0.0-stage` and `0.0.1-rc.0` (dist-tags `latest` and `next` on `0.0.1-rc.0`), and a clean `npm install @kaihacksai/kaal-shares@0.0.1-rc.0 --package-lock-only` in an empty folder resolves it from `https://registry.npmjs.org/...` with integrity `sha512-9hJ9RpwXIKMl5zgkXxSWfNrMtE2vsGnws5WooDBDxubfvHNArhlOj3tdQ8GGzRAG1FMv36yHEJwOjfzB/E7fxQ==`, equal to the published one and to the vendored tarball GUIDES carries today (the same artifact). TC55 reads exactly those two supplied files and is GREEN on them; without them it is UNKNOWN. The DO pins `@kaihacksai/kaal-shares@0.0.1-rc.0` as a plain dependency, and TC54 also requires that GUIDES' own lockfile resolves SHARES from `registry.npmjs.org`, not from a file.

### Release gates for the rc.0 publication (needs, bound to the product)

| Gate | What it must show | Bound to |
| --- | --- | --- |
| The GUIDES eval has run | `kaal-guides verify eval` PASS on the GUIDES eval folder (a complete run, evidence reconciled), where the eval's definition names **`@kaihacksai/kaal-guides`** as its subject and pins the digest of the **packed rc.0 artifact** (the tarball integrity the release record states). An eval of another package, or of another digest, does not satisfy it. | the intended product |
| `verify self` | `kaal-guides verify self` PASS (CHG8) | the same artifact |

- The eval standard (CHG9) has to be on main for `verify eval` to exist: Promoting owns that (its collector is being merged with main in #4725).
- The eval itself is a separate GUIDES Change (proposed CHG16: definition, pilot, `kaal/eval/guides`), then a DO that the evaluator the Owner chooses runs, then the CPO's evidence review. None of it is authorised to run yet.
- `"private": true` is removed only in the release PR under the Owner's publication go.

## After the DO (not this Change)

The release record at `02-releases/0/0/1/rc.0/`, the Owner's `authorization.json` and the manual first publication, as CHG11's runbook states. Each needs the Owner's go.

## Cases

TC54 (GAP1) reads `package.json` and the `vendor/` folder; RED today. TC55 is the BLK1 block Case.

## Scope

GUIDES only. No WIRE, ruleset, publication, trusted-publisher configuration or eval run.
