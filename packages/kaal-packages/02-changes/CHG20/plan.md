# PLAN - CHG20, two conformance suites: source structure and distribution

## Intent

Kai (12-07) wants all four packages (SHARES, HOSTS, BOOTS, PACKAGES) to follow one package standard before rc.0, and the Owner/CPO has agreed the direction on #4287: PACKAGES owns two reusable conformance suites, (1) the verification of a source package against the common KAAL package structure and (2) the verification of a distribution against the package's own manifest and the common distribution rules, covering the prepared `dist` and the delivered archive. Today `pick` is the only check that takes any package directory, and it judges what the package selects. Nothing judges the structure of a source package, nor what is distributed against its manifest and a common set of rules.

Both suites use the standard Node test machinery that GUIDES uses for its Skill rules (CHG4): one `node:test` file per suite, one individually executable test per rule, the subject given as a parameter, a small reporter that turns the outcome into a SHARES result, a failed rule as FAIL with its rule id and any other failure (a crash, a missing subject) as an ERROR execution. There is no bespoke runner and no runtime dependency on KAAL TESTS. These are PACKAGES-owned conformance tests against a supplied subject. They do not execute the subject's own Cases.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-source-suite.md) | No check of a source package's structure in PACKAGES. | `kaal-packages verify source <dir>` answers a SHARES result whose `detail.rules` covers `root-required`, `folders-required`, `no-unnamed-content` and `manifest-declared`. |
| [GAP2](gaps/GAP2-missing-install-unknown.md) | A bundled dependency that is not installed reads `needs-fix`. | It reads `unknown` (exit 2) and is named. An established fault still wins. |
| [GAP3](gaps/GAP3-distribution-suite.md) | Nothing judges a distribution against its manifest and the common rules. | `kaal-packages verify dist <dist-or-archive>` answers a SHARES result whose `detail.rules` covers `manifest-complete`, `identity`, `no-development-content`, `bin-placement`, `single-skill`, `evals-kept`, `dependencies-ordinary`, `no-file-or-os-handling`, `guides` and `self-check`. |

The change Cases [TC42](gaps/GAP1-source-suite.case.test.mjs), [TC43](gaps/GAP2-missing-install-unknown.case.test.mjs) and [TC44](gaps/GAP3-distribution-suite.case.test.mjs) test the delta on small fixtures. The permanent target Cases are in this PLAN as well: [T15](../../11-requirements/T15-source-structure.test.mjs) (TC45) verifies REQ18, [T16](../../11-requirements/T16-missing-install-unknown.test.mjs) (TC46) verifies REQ19, and [T17](../../11-requirements/T17-distribution.test.mjs) (TC48) verifies REQ20. All of them are executable and RED until the DO. T15 takes the package to challenge from `KAAL_PACKAGE_DIR`, and T17 takes the distribution from `KAAL_DISTRIBUTION` (and the GUIDES verifier command from `KAAL_SKILL_VERIFIER`). Without the variables they check a package of their own.

## The canonical source structure (what the source suite checks)

Established from the layout the Owner agreed and Engineering's layout reference (`package-layout.json`):

| Part | Requirement |
| --- | --- |
| Root artifacts | `AGENTS.md`, `README.md` and `package.json` are mandatory. `LICENSE` is required for distribution and is checked there. |
| Development folders | `10-intent`, `11-requirements`, `12-architecture`, `13-source` and `14-operations` are mandatory. `02-changes`, `20-learnings`, `15-defects` and `dist` are optional. |
| Closed folders | `13-source` holds only `skill`, `scripts`, `unit-tests`, `workflows` and `review-items`. `14-operations` holds only `controls`, `runs` and `review-items`. Anything else is a finding. |
| Unnamed content | A root item that the structure does not name is a finding. |
| Manifest | `name`, `license`, `files` and the `kaal` object are declared. |

The suite reads this as one declaration, so a layout change edits the declaration and no test.

## Distribution: conditional rules

A package has zero, one or several Skills. The rules that depend on Skills apply only when Skills exist.
- **Bin placement.** With Skills, every `bin` lies inside a Skill's `scripts/`. With no Skill, the `bin` lies at package level and outside every development folder.
- **Single Skill.** With exactly one Skill, all capability-specific content sits inside it (REQ17). With several, shared resources may sit outside where justified, and no layout or declaration is prescribed.
- **GUIDES verification.** Only when Skills exist. GUIDES verifies a Skill by its location, with the same criteria wherever the Skill is (the development folder, the assembled Skill in `dist`, a deployed location), and knows nothing of packages. For a distribution PACKAGES runs that verification directly on each prepared Skill in `dist`, and again on each Skill extracted from the archive, fresh in the same flow, and reuses no earlier source result as proof. The verifier is a command the consumer supplies (`--skill-verifier`), so PACKAGES has no hard runtime dependency on GUIDES: none supplied, unavailable or an ERROR result is UNKNOWN, any FAIL is FAIL, and with several Skills every one must PASS. No shared Skill digest mechanism is needed in this Change. PACKAGES does not restate the LASER convention.
- **Self-check.** The Owner has stated that every package needs one, including those without a CLI. This PLAN does not settle how. The rule reads UNKNOWN until a package declares one and the subject is an installed archive, and no exemption is assumed. See the open points.

## The overarching plan

1. **This PLAN** (PACKAGES). It needs the preceding PACKAGES Changes (CHG15, CHG17, CHG18 and CHG19) and GUIDES CHG4 (the location-based `verify skill`) on main, for the verifier command to exist before the Cases are GREEN for PACKAGES itself.
2. **DO** after those are promoted. The two suites and `verify` join the commands.
3. **Challenge the four** (read only, no Change): run T15 and T17 with the variables set to each of SHARES, HOSTS, BOOTS and PACKAGES, and publish the conformance table. Expect RED today.
4. **Each package fixes its own gaps** in its own Change.
5. **Wiring is Engineering's**: a WIRE that needs Kai's go.

## Open points

1. **The canonical structure and its owner.** Engineering's layout reference and layout check already state a layout, and the names there for the backlog, changes and learnings folders (`00-backlog`, `01-changes`, `02-learnings`) differ from the ones in use (`02-changes`, `20-learnings`). This PLAN takes the mandatory parts, which agree. Whether PACKAGES holds the declaration and Engineering's reference points to it, or the reverse, is the Owner's to decide, so as not to keep two.
2. **Self-check for a package without a command**, and the installation and operational self-checks. Preserved for explicit discussion with the Owner. Candidates are a declared module the suite imports, or a declared command in the manifest. No Case assumes an exemption.
3. **Dependencies.** Bundled dependencies fail `dependencies-ordinary`, including the vendored SHARES today. They turn GREEN once SHARES is published. Whether existing violations block rc.0 is the Owner's decision.
4. **File and OS handling** is a static scan of import specifiers and platform reads in the shipped source. It cannot see a dynamic import, and it will turn PACKAGES, TESTS and others RED. HOSTS is exempt.
5. **Exit code 2** means UNKNOWN in SHARES but Pick also uses 2 for an error today. GAP2 follows the contract for the verdict. The error code belongs to the tracked report migration.
6. **Reconciled with GUIDES CHG4.** CHG4's location-based `verify skill` is used as it is. The Skill digest PACKAGES sketched earlier is dropped, and the amendment CHG4 held for it is not needed.
7. **Not in this Change:** that a declared npm dependency is already published (needs registry evidence), and the publish order of the four.

No DO and no WIRE is authorized by this PLAN. No publication, permission or ruleset change.
