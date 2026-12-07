# ACT - KAAL BOOTS

This retrospective closes the BOOTS Changes for `@kaihacksai/kaal-boots@0.0.1-rc.0`: [C1](../../../kaal-boots/02-changes/C1/plan.md) generic Skill installation, [C2](../../../kaal-boots/02-changes/C2/plan.md) publish basics, [C3](../../../kaal-boots/02-changes/C3/plan.md) TypeScript source built by PACKAGES and [C4](../../../kaal-boots/02-changes/C4/plan.md) CASE ownership with `kaal init`. Nothing is published yet.

## Liked

TC1 to TC4 verify REQ1 to REQ4 through the packaged artifact only: the tarball that PACKAGES Picks and Packs from a clean checkout, installed offline in a clean consumer on Node 24. The Cases were RED before `kaal init` existed and are GREEN now. The package ships four plain Markdown definitions and does not depend on any other KAAL package.

## Learned

The PACKAGES compiler had no Node typings, so BOOTS first carried local shims. The CPO held that, PACKAGES C6 supplied `@types/node`, and BOOTS dropped the shims after a pure SYNC of main into its collector. A Case must not import another package's fixtures, so TC1 to TC4 drive PACKAGES through its CLI only. A SYNC must be a branch with a real merge commit and a Reason chapter, and a PR whose head is `main` cannot be judged. Cases are named `TCn` and sit beside their requirements with `verifies` pointing outward only.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| First npmjs delivery of `0.0.1-rc.0` on dist-tag `next` | UNKNOWN | Owner-authorized manual publish, then registry integrity, the `next` tag and a fresh consumer installation. |
| Engineering protects its own KAAL installation through one Git hook command | UNKNOWN | Not built. This is the first composed milestone and needs its own Change. |
| Upgrade of an existing CASE standard | UNKNOWN | `kaal init` refuses a differing standard. An explicit upgrade is its own Change. |
| `kaal --help` and the PLAN #3791 wording | UNKNOWN | `--help` still exits 1 with a parse error, and #3791 names the fourth concept Expectations while the standard says Exchange. |

## Longed For

Promotion of BOOTS to main, then the Owner's manual first publish and its confirmation. PACKAGES could check `publishConfig.access` for scoped names at Pick. Core's own CASE copy should be retired in a separate Change, with no migration of existing capabilities before then.
