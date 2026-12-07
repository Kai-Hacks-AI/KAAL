# PLAN - CHG20, two conformance suites and a shipped self-check

## Intent

Kai (12-07) wants all four packages (SHARES, HOSTS, BOOTS, PACKAGES) to follow one package standard before rc.0. The Owner/CPO has agreed the direction on #4287: PACKAGES owns two reusable conformance suites, (1) a source package against the common KAAL package structure and (2) a distribution, the prepared `dist` and the delivered archive, against the package's own manifest and the common distribution rules, and every package ships a consumer-invoked self-check. Today `pick` is the only check that takes any package directory, and it judges what the package selects.

Both suites use the standard Node test machinery that GUIDES uses for its Skill rules (CHG4): one `node:test` file per suite, one individually executable test per rule, the subject as a parameter, a small reporter that turns the outcome into a SHARES result, a failed rule as FAIL with its rule id and any other failure (a crash, a missing subject) as an ERROR execution. There is no bespoke runner and no runtime dependency on KAAL TESTS. They are PACKAGES-owned conformance tests against a supplied subject and do not execute the subject's own Cases.

## Owner decisions recorded (#4287, 12-07)

1. PACKAGES owns the single canonical source structure declaration, [package-structure.json](../../11-requirements/package-structure.json). Engineering consumes it and keeps no competing definition.
2. Known conformance violations block rc.0, with no implicit exemption. The one exemption (HOSTS may handle files and the operating system) is written in the declaration. A capability that is explicitly deferred is distinct from a failure of delivered intent.
3. Every package, libraries without a CLI included, carries the mechanism for an executable, consumer-invoked self-check made of existing Test Cases that demonstrate its delivered intent on main (REQ21, GAP4). Kai (12-07) set the three layers: (1) a package tests its own scope (the package requirement, PACKAGES), (2) it tests what it ships, independent of the machinery that built it (the self-check), and (3) it has Cases that test what it produces in its target context (the target check). Layers 2 and 3 are Skill requirements owned by GUIDES (LASER); PACKAGES references them and defines neither. PACKAGES ships what the manifest selects and checks that it ships.
4. UNKNOWN is never a passing conformance verdict. A verdict is PASS only when every rule is PASS or not applicable, FAIL when any rule is FAIL, and UNKNOWN otherwise. T15 and T17 assert PASS, not only the absence of FAIL.
5. GUIDES verification stays direct and location-based, with no digest.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-source-suite.md) | No check of a source package's structure in PACKAGES. | `kaal-packages verify source <dir>` answers a SHARES result whose rules (`root-required`, `folders-required`, `no-unnamed-content`, `manifest-declared`) follow the declaration. |
| [GAP2](gaps/GAP2-missing-install-unknown.md) | A bundled dependency that is not installed reads `needs-fix`. | It reads `unknown` (exit 2) and is named. An established fault still wins. |
| [GAP3](gaps/GAP3-distribution-suite.md) | Nothing judges a distribution against its manifest and the common rules. | `kaal-packages verify dist <dist-or-archive> [--skill-verifier <command>]` answers a SHARES result for `manifest-complete`, `identity`, `no-development-content`, `bin-placement`, `single-skill`, `evals-kept`, `dependencies-ordinary`, `no-file-or-os-handling`, `guides` and `self-check-shipped`. |
| [GAP4](gaps/GAP4-self-check-selection.md) | A package cannot ship Test Cases. | `kaal.selfCheck` selects the delivered-product Cases and where they ship, and Pick ships exactly those. |

Change Cases: [TC42](gaps/GAP1-source-suite.case.test.mjs), [TC43](gaps/GAP2-missing-install-unknown.case.test.mjs), [TC44](gaps/GAP3-distribution-suite.case.test.mjs) and [TC49](gaps/GAP4-self-check-selection.case.test.mjs). Permanent target Cases in this PLAN: [T15](../../11-requirements/T15-source-structure.test.mjs) (TC45, REQ18), [T16](../../11-requirements/T16-missing-install-unknown.test.mjs) (TC46, REQ19), [T17](../../11-requirements/T17-distribution.test.mjs) (TC48, REQ20) and [T18](../../11-requirements/T18-self-check.test.mjs) (TC50, REQ21). All are executable and RED until the DO. T15, T17 and T18 take the subject to challenge from `KAAL_PACKAGE_DIR`, `KAAL_DISTRIBUTION` (with `KAAL_SKILL_VERIFIER`) and `KAAL_SELF_CHECK_ARCHIVE` (with `KAAL_SELF_CHECK_PACKAGE` and `KAAL_SELF_CHECK_LOCATION`). Without them they check a package of their own.

## The canonical source structure

The declaration reconciles Engineering's layout reference (`package-layout.json`, with `00-backlog`, `01-changes`, `02-learnings`) with the layout agreed on 4 Dec and in use. Names in use win: `02-changes` and `20-learnings`. The reference's `skill` child of `13-source` is `skills` (one folder per Skill, as the declared build expects).

| Part | In the declaration |
| --- | --- |
| Mandatory root | `AGENTS.md`, `README.md`, `package.json`, `LICENSE` |
| Optional root | `CLAUDE.md`, `package-lock.json`, `tsconfig.json`, `.gitignore`, `*.kaal.json` |
| Mandatory folders | `10-intent`, `11-requirements`, `12-architecture`, `13-source`, `14-operations` |
| Optional folders | `00-strategy`, `01-backlog`, `02-changes`, `15-defects`, `20-learnings` |
| Generated or transitional | `dist`, `node_modules`, `vendor` (bundled dependencies until the supplier is published) |
| Closed | `13-source`: `skills`, `scripts`, `libs`, `unit-tests`, `workflows`, `review-items`. `14-operations`: `controls`, `runs`, `review-items`. `20-learnings`: `retros`, `research`, `rehearsals`, `reviews` |
| Anywhere | `*.test.mjs`, `*.test.ts` and `*.case.test.*` files, because Cases sit beside what they test |
| Manifest | `name`, `license`, `files`, `kaal` |

What exists on main today differs, and the suite will say so (detect first):

| Package | Differs from the declaration |
| --- | --- |
| kaal-shares | no `10-intent`, `11-requirements`, `12-architecture`; `dist` committed or present |
| kaal-boots | no `12-architecture`, `14-operations`; root `case`, `skills` |
| kaal-hosts | no `package.json`, `AGENTS.md`, `README.md`, `LICENSE`, `12-architecture`, `14-operations`; `00-changes` |
| kaal-packages | root `skills`, `test`, `20-learning`, `vendor` |
| kaal-guides | no `10-intent`, `12-architecture`, `13-source`, `14-operations`; root `skills`; `20-learning` |
| kaal-tests | no `10-intent`, `12-architecture`, `13-source`; root `skills`, `test` |

The Skill location in particular needs the Owner's eye: the declaration puts the Skill source under `13-source/skills`, built into `skills/` in `dist`, which is how the declared build works, while packages today keep `skills/` at the root.

## Distribution: conditional rules and the self-check

A package has zero, one or several Skills. The rules that depend on Skills apply only when Skills exist.
- **Bin placement.** With Skills, every `bin` lies inside a Skill's `scripts/`. With no Skill, the `bin` lies at package level and outside every development folder.
- **Single Skill.** With exactly one Skill, all capability-specific content sits inside it (REQ17). With several, shared resources may sit outside where justified, with no layout or declaration prescribed.
- **GUIDES verification.** Only when Skills exist, and not duplicating LASER. PACKAGES runs GUIDES' location-based verification, supplied as a command, directly and fresh on each prepared Skill in `dist` and on each Skill extracted from the archive. None supplied, unavailable or an ERROR is UNKNOWN, and any FAIL is FAIL.
- **Self-check.** The distribution rules permit the Test Cases the manifest selects for the self-check and exclude every development-only test. `self-check-shipped` is FAIL when a package declares none: there is no exemption for a package without a command. Conformance checks that the self-check is declared and ships. Running it is operational (REQ21, T18): the consumer runs it against the installed artifact, with the source tree absent and no KAAL TESTS dependency. A delivered-product Case reuses its criteria, so no logic is duplicated.

## The overarching plan

1. **This PLAN** (PACKAGES). Its Cases need the preceding PACKAGES Changes (CHG15, CHG17, CHG18, CHG19) and GUIDES CHG4 (the location-based `verify skill`) on main to be GREEN for PACKAGES itself.
2. **DO** after those are promoted. Authorization is separate.
3. **Challenge the four** (read only): run T15, T17 and T18 against SHARES, HOSTS, BOOTS and PACKAGES and publish the conformance table. Expect RED today, and since violations block rc.0, each package fixes its gaps in its own Change.
4. **Engineering** consumes the declaration and wires one run per package (a WIRE that needs Kai's go).

## Open points

1. **Canonical names.** The declaration above is a proposal that the Owner confirms before approval: the optional and mandatory sets, `skills` for the Skill source, and `vendor` as transitional. Engineering's layout reference and layout check are to consume it.
2. **Selection of the delivered-product Cases.** A package chooses them by listing the source paths. Whether TESTS should mark a Case as development or delivered in its header is TESTS' to decide, and not assumed here.
3. **Dependencies.** Bundled dependencies fail `dependencies-ordinary`, including the vendored SHARES today, and so block rc.0 until SHARES is published.
4. **File and OS handling** is a static scan of import specifiers and platform reads in the shipped source. It cannot see a dynamic import, and it will turn PACKAGES, TESTS and others RED.
5. **Exit code 2** means UNKNOWN in SHARES but Pick also uses 2 for an error today. GAP2 follows the contract for the verdict. The error code belongs to the tracked report migration.
6. **Not in this Change:** that a declared npm dependency is already published (needs registry evidence), and the publish order of the four.

No DO, WIRE or publication is authorized by this PLAN. No permission or ruleset change.

## Amendment 1 (Kai, 12-07): the self-check is a Skill requirement

The self-check and the target check are Skill requirements, so GUIDES owns what they are and PACKAGES owns only the mechanism that carries them. This amendment changes no Case and no gap target: REQ21 is reworded (mechanism, with GUIDES' requirement named as an open dependency), GAP4 also ships the files a selected Case reads beside it and keeps each Case's `verifies` metadata, so the Skill's `verify self` can run the shipped Cases with `node --test` and no bundled runner. T18 and TC49 still hold: the shipped Cases are the selected ones and nothing else. A `kaal.targetCheck` selection is not added: it waits for GUIDES to state the requirement, and PACKAGES develops towards all three layers once it does. Open question to GUIDES: the exact wording of the Skill requirement for layers 2 and 3.
