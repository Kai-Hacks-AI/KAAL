# PLAN - CHG20, the package standard as Cases that run against any package directory

## Intent

Kai (12-07): all four packages (SHARES, HOSTS, BOOTS, PACKAGES) follow one package standard before rc.0, and PACKAGES owns Test Cases that protect it. Today `pick` is the only check that takes any package directory, and it judges what the package selects, not whether the package follows the standard. Nothing says that a command lives in the Skill, that `dist` is not shipped, that a package declares itself, that its dependencies are ordinary, or that file and operating-system handling stay in HOSTS. This Change adds those rules to the Pick report and one target Case that runs them, plus the command contract, against a package directory given to it, so each of the four can be challenged and PACKAGES challenges itself. It also makes a missing installation UNKNOWN, so that a package without `node_modules` is not blamed.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-standard-report.md) | Pick does not report the package standard. | The Pick report lists `standard`, one PASS or FAIL per rule: `skill-holds-scripts`, `no-dist-shipped`, `kaal-declared`, `dependencies-ordinary`, `no-file-or-os-handling`, `evals-kept`, and `guides`, which is the GUIDES verdict handed in as a SHARES result (UNKNOWN without usable evidence). The verdict does not change. |
| [GAP2](gaps/GAP2-missing-install-unknown.md) | A declared bundled dependency that is not installed reads `needs-fix`. | It reads `unknown` (exit 2) and is named. An established fault still wins with `needs-fix`. |

| [GAP3](gaps/GAP3-total-tarball.md) | Pack verifies the tarball equals Pick's selection and judges nothing more. | The Pack report lists `total`: `tarball-matches-dist` and `tarball-standard` (the standard rules evaluated again on the extracted tarball). |

The change Cases [TC42](gaps/GAP1-standard-report.case.test.mjs), [TC43](gaps/GAP2-missing-install-unknown.case.test.mjs) and [TC44](gaps/GAP3-total-tarball.case.test.mjs) test the delta on small fixtures, one violation per rule. They are executable and RED until the DO. REQ18 and REQ19 are new and have no target Case yet: the DO promotes one, `T15`, for REQ18 and one for REQ19.

## Two dimensions (Kai 12-07)

A package is valid when both hold. **Dist**: the content Pick prepares (GAP1, the rules on the Pick receipt). **Total**: the packed tarball as shipped and as installed. GAP3 judges the tarball in the Pack report. The target Case T15 then installs the tarball in a clean consumer, runs the installed command with `help`, and runs the Skill copied alone. Order: GUIDES validates the Skill first (its LASER verify PLAN), then PACKAGES validates the package, so this PLAN's DO follows the GUIDES PLAN and consumes its report.

## How PACKAGES and GUIDES play together (Kai 12-07)

GUIDES owns the LASER convention, on top of agentskills.io, adding the KAAL rules (`SKILL.md`, the optional `libs/`, `assets/`, `scripts/`, `evals/`, `references/`, the guidance files). PACKAGES does Pick, Pack, Ship and Confirm on top, and owns the package tests. So the Cases here cover packaging only and restate no LASER rule. The one link is a data link: a GUIDES `verify` result (a SHARES result, `kaal-shares/result@1`) is handed to Pick with `--guides-report <file>`, and Pick reports it as the rule `guides`, UNKNOWN when no report is given or the result is an ERROR execution. Today `kaal-guides verify` checks only the agentskills format of a Skill directory and does not take a package or check the LASER rules; a `verify <package>` that reports LASER is a GUIDES Change of its own, and this PLAN does not call the report a LASER verdict until it exists. PACKAGES never imports GUIDES and never verifies a GUIDES target. A standard file that declares paths once is a possible later gap, built on LASER as GUIDES defines it, and is not in this Change.

## The overarching plan

1. **This PLAN** (PACKAGES). It states the rules and the Cases. It needs CHG15 (help), CHG17 (`kaal` declaration), CHG18 and CHG19 (Skill layout and distribution) on main before its Cases can be GREEN for PACKAGES itself.
2. **DO** after those are promoted. The standard rules join the Pick report. Target Case T15 takes the package directory from `KAAL_PACKAGE_DIR`: it Picks that directory, reads the `standard` report, and runs the Picked bin with `help` (plain text, exit 0). Without the variable it checks its own fixtures, so PACKAGES' suite stays self-contained. UNKNOWN when the directory cannot be judged, never silently PASS.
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
