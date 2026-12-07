# PLAN - CHG20, the package standard as Cases that run against any package directory

## Intent

Kai (12-07): all four packages (SHARES, HOSTS, BOOTS, PACKAGES) follow one package standard before rc.0, and PACKAGES owns Test Cases that protect it. Today `pick` is the only check that takes any package directory, and it judges what the package selects, not whether the package follows the standard. Nothing says that a command lives in the Skill, that `dist` is not shipped, that a package declares itself, that its dependencies are ordinary, or that file and operating-system handling stay in HOSTS. This Change adds one command, `kaal-packages verify <package>`, that reports those rules for a package directory given to it, plus one target Case that runs it, so each of the four can be challenged and PACKAGES challenges itself. It also makes a missing installation UNKNOWN, so that a package without `node_modules` is not blamed.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-standard-report.md) | There is no `verify` command and nothing reports the package standard. | `kaal-packages verify <package>` answers a SHARES result whose `detail.dist` lists one PASS or FAIL per rule: `skill-holds-scripts`, `no-dist-shipped`, `kaal-declared`, `dependencies-ordinary`, `no-file-or-os-handling`, `evals-kept`, and `guides`, which is the GUIDES verdict handed in as a SHARES result (UNKNOWN without usable evidence). The verdict does not change. |
| [GAP2](gaps/GAP2-missing-install-unknown.md) | A declared bundled dependency that is not installed reads `needs-fix`. | It reads `unknown` (exit 2) and is named. An established fault still wins with `needs-fix`. |

| [GAP3](gaps/GAP3-total-tarball.md) | Pack verifies the tarball equals Pick's selection and judges nothing more. | `detail.total` lists `tarball-matches-dist`, `tarball-standard`, `installs` and `self-test` (the installed command runs the self-test the manifest declares, and it completes with exit 0). |

The change Cases [TC42](gaps/GAP1-standard-report.case.test.mjs), [TC43](gaps/GAP2-missing-install-unknown.case.test.mjs) and [TC44](gaps/GAP3-total-tarball.case.test.mjs) test the delta on small fixtures, one violation per rule. They are executable and RED until the DO. The permanent target Cases are part of this PLAN and RED until the DO, like the change Cases: [T15](../../11-requirements/T15-package-standard.test.mjs) (TC45) verifies REQ18, and [T16](../../11-requirements/T16-missing-install-unknown.test.mjs) (TC46) verifies REQ19. T15 takes the package directory to challenge from `KAAL_PACKAGE_DIR` (and the GUIDES result from `KAAL_GUIDES_REPORT`), and checks a package of its own without them.

## One command, two dimensions (Kai 12-07)

There is one command, `kaal-packages verify <package>`. It drops the idea of a second verb, `validate`, which belongs to REVIEWS, and folds install-and-run into the second dimension. A package is valid when both dimensions hold. **Dist**: the content Pick prepares (GAP1, `detail.dist`). **Total**: the packed tarball as shipped, installed and self-tested (GAP3, `detail.total`). The standard expects every package to ship a self-test, declared as `kaal.selfTest` (the arguments of the installed command; the name is open for the Owner). Under the total, `verify` installs the tarball in a clean consumer, runs the self-test and requires exit 0. The standard does not require that a package has Cases, because planned RED Cases would turn every PLAN red. Order: GUIDES validates the Skill first (its LASER verify PLAN), then PACKAGES validates the package, so this PLAN's DO follows the GUIDES PLAN and consumes its report.

## How PACKAGES and GUIDES play together (Kai 12-07)

GUIDES owns the LASER convention, on top of agentskills.io, adding the KAAL rules (`SKILL.md`, the optional `libs/`, `assets/`, `scripts/`, `evals/`, `references/`, the guidance files). PACKAGES does Pick, Pack, Ship and Confirm on top, and owns the package tests. So the Cases here cover packaging only and restate no LASER rule. The one link is a data link: a GUIDES `verify` result (a SHARES result, `kaal-shares/result@1`) is handed to `verify` with `--guides-report <file>`, and `verify` reports it as the rule `guides`, UNKNOWN when no report is given or the result is an ERROR execution. Today `kaal-guides verify` checks only the agentskills format of a Skill directory and does not take a package or check the LASER rules; a `verify <package>` that reports LASER is a GUIDES Change of its own, and this PLAN does not call the report a LASER verdict until it exists. PACKAGES never imports GUIDES and never verifies a GUIDES target. A standard file that declares paths once is a possible later gap, built on LASER as GUIDES defines it, and is not in this Change.

## The overarching plan

1. **This PLAN** (PACKAGES). It states the rules and the Cases. It needs GUIDES CHG4 (the verify result that names each Skill with its digest), CHG15 (help), CHG17 (`kaal` declaration), CHG18 and CHG19 (Skill layout and distribution) on main before its Cases can be GREEN for PACKAGES itself.
2. **DO** after those are promoted. `verify` joins the commands. Target Case T15 (already in this PLAN) takes the package directory from `KAAL_PACKAGE_DIR`: it runs `verify` on that directory, reads `detail.dist` and `detail.total`, and runs the installed command with `help` (plain text, exit 0). Without the variable it checks its own fixtures, so PACKAGES' suite stays self-contained. UNKNOWN when the directory cannot be judged, never silently PASS.
3. **Challenge the four** (read only, no Change): run T15 with `KAAL_PACKAGE_DIR` set to each of SHARES, HOSTS, BOOTS and PACKAGES, and publish the conformance table. Expect RED today: the `bin` not yet in the Skill (SHARES, BOOTS, GUARDS follow CHG18), bundled SHARES until SHARES is published, and file and OS imports in every package except HOSTS.
4. **Each package fixes its own gaps** in its own Change, against that table. File and OS handling moves behind HOSTS.
5. **Wiring is Engineering's**: one T15 run per package directory in CI. That is a WIRE and needs Kai's go. TESTS and CONTROLS supply the machinery and no Change is opened for them.

## Scope and open points for the CPO

PLAN only, with the executable change Cases. No Pick code. Detect first, prevent later (Owner decision 12-07): the standard reports and does not gate.

1. **File and OS handling** is a static scan of import specifiers (`node:fs`, `node:path`, `node:os`, `node:child_process`, bare or prefixed) and platform reads in the Skill's JavaScript. It is a heuristic: it cannot see a dynamic import, and it will turn PACKAGES, TESTS and others RED, because they use these modules. That is the point of the rule, and it is the Owner's call whether rc.0 waits for HOSTS to offer what they need.
2. **Bundled dependencies** FAIL `dependencies-ordinary`, including the vendored SHARES today. They turn GREEN once SHARES is published and each package depends on it as an ordinary npm dependency. CHG14 and CHG19 GAP2 keep the mechanism for the interim.
3. **Exit code 2** means UNKNOWN in the SHARES contract, but Pick also uses 2 for an error today. GAP2 follows the contract for the verdict; resolving Pick's error code belongs to the tracked report migration.
4. **Not in this Change:** that a declared npm dependency is already published (needs registry evidence, UNKNOWN without it), and the publish order of the four. Both are a next small PLAN if Kai wants them.

No publication, WIRE, permission or ruleset change.

## Answers to the CPO review

1. **Self-test applicability.** `help` and `self-test` apply to a package that declares a `bin`. A library-only or guidance-only package has no command: both read PASS with `applicable: false` and a reason, and it declares no `selfTest`. TC44 covers it.
2. **GUIDES evidence bound to the packaged content.** The GUIDES result names each Skill with its content digest. `verify` compares it with the digest of the Skill in `dist`. Stale, unrelated, ERROR or absent evidence is UNKNOWN, and with several Skills every Skill must be named and PASS. The new need on GUIDES is that its result names each Skill with a digest; PACKAGES computes its own and does not trust the name alone. TC42 covers it.
3. **Permanent target Cases** T15 (REQ18) and T16 (REQ19) are in this PLAN.
4. **Dependencies.** The DO depends on GUIDES CHG4 and the preceding PACKAGES Changes. Whether existing violations block rc.0 stays an Owner decision.
