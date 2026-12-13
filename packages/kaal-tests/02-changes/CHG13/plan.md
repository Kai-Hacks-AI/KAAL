---
id: CHG13
guid: e7d08acc-9cb6-4a88-bd51-9557319d093e
---

# PLAN - kaal-tests: packaged by the PACKAGES standard

## Why

Kai's publication sequence (12-12) puts TESTS fifth, and the readiness review ([readiness-review-2026-12-12](/mnt/project-files/tests/readiness-review-2026-12-12.md)) found the package still ships in its pre-standard shape: the script is a plain `.mjs` kept under `skills/`, there is no `kaalBuild` declaration, and the development `AGENTS.md` is the only one. The eval definition has to measure the capability as it will be delivered, so packaging comes first. TESTS produces observations, not product judgments; nothing here changes that.

## Move: current to intended

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-packaged-by-the-standard.md) | Sources and the shipped Skill are one flat folder; no build declaration; no consumer `AGENTS.md`. | Sources under `13-source/`, the build declared in `package.json` (`kaalBuild`), the Skill and the consumer `AGENTS.md` assembled by PACKAGES Pick. Behaviour unchanged. |

Requirement [REQ20](../../11-requirements/REQ20.md) with its target Case TC703 beside it. Change Case TC704 (GAP1) and block Case TC705 (BLK1) live only in this Change. All three Cases are RED or UNKNOWN today by design.

## What the DO would do

- Move the Skill source to `13-source/skills/kaal-tests/` (SKILL.md, references, the script as erasable TypeScript) and declare it with `kaalBuild.skill`, as kaal-shares and kaal-hosts do. `bin` points at the built script inside the Skill.
- Write the consumer `AGENTS.md` as its own source (one pointer to the installed Skill) and declare it with `kaalBuild.agents`. The root `AGENTS.md` stays the development file and is not shipped.
- Keep every existing command and exit code as it is. The existing Cases stay GREEN (regression); paths they use follow the move.
- Refresh [release-readiness.md](../../14-operations/release-readiness.md), which omits CHG12.

## Blocks

[BLK1](blocks/BLK1-consumer-agents-declaration.md): PACKAGES must offer the consumer `AGENTS.md` declaration (CHG31, `kaalBuild.agents`) on main. No DO until BLK1's Case is GREEN and this PLAN is approved.

## Out of scope

Replacing vendored SHARES (CHG14), `verify self` and `verify standard` and the outside-in Skill (CHG15), the BASS eval definition (CHG16), any eval run, WIRE, ruleset or publication. The CHG12 ACT retro is its own PR.

## Amendment 1 (BLK1 supplier named)

PACKAGES CHG31 is on main (#4972, merge `302c791`). The enduring Case that verifies its REQ30 is PACKAGES TC80 (`b73c1fcf-c6a1-4e59-96a0-3f2ac44be7c9`, `packages/kaal-packages/11-requirements/T19-consumer-agents.test.ts`). TC705 now names it as its supplier Case. Nothing else changes: the pattern is PACKAGES TC78's, the Case stays repository-side, and the DO still waits for this amendment to be approved.

Demonstrated with `KAAL_OBSERVER_REPORT` from `kaal-tests verify <TC80 guid> packages/kaal-packages` (complete, GREEN, succeeded) and `KAAL_OBSERVED_COMMIT` at main `302c791`:

| Scenario | Evidence | TC705 |
| --- | --- | --- |
| GREEN | complete report, TC80 GREEN, GUID present at the bound commit, commit on main | pass |
| RED | the same report with TC80 RED | fail |
| RED | the same report bound to `0877817~1`, which predates CHG31 and does not hold TC80 | fail |
| UNKNOWN | no report supplied | todo |
| UNKNOWN | report not bound to a commit | todo |
| UNKNOWN | report with `complete: false` | todo |

## Amendment 2 (BLK2: Engineering runs the packaged TESTS)

Found at the start of the DO, before any change: Engineering's workflows `kaal-tests.yml` and `kaal-guides.yml` (and their wired copies under `.github`), its `tests-gate.mjs` and the Cases that read it run TESTS from the repository source path `packages/kaal-tests/skills/kaal-tests/scripts/kaal-tests.mjs`. Moving the sources under `13-source/` removes that path, so the DO as planned would turn those rows red on main. Under the cross-scope block rule this is a block, not an edit of Engineering's files from here.

- [BLK2](blocks/BLK2-engineering-runs-the-packaged-tests.md): Engineering's rows run the built script that TESTS's `bin` declares. Block Case TC708 follows the BLK1 pattern (TC78 evidence binding) and is UNKNOWN until Engineering names the Case that verifies the need.
- **No temporary forwarder** at the old source path (Owner, 12-12). The flat `skills/` folder is gone in the DO, as GAP1 states.
- Engineering's work, and the WIRE of its workflows (which needs Kai's separate go), are its own. The DO starts when TC705 and TC708 are both GREEN.

## Amendment 3 (BLK2 supplier named)

Engineering's CHG51 WIREs are on main (#5023 `tests-bin.sh`, #5036 `kaal-guides.yml`, main `c5c0e1a`). The Case that verifies BLK2's need is Engineering TC645 (`ba092da4-e0e4-4dc6-b8fb-309d9de03c65`, CHG51 GAP3: no installed workflow reaches into a package source path, and the entry resolved for the current TESTS runs). TC708 now names it as its supplier. Nothing else changes: the pattern is TC705's (PACKAGES TC78 evidence binding), and it does not wait for CHG13.

Demonstrated with `KAAL_OBSERVER_REPORT` from `kaal-tests verify <TC645 guid> engineering/.kaal` (complete, GREEN, succeeded) and `KAAL_OBSERVED_COMMIT` at main `c5c0e1a`:

| Scenario | Evidence | TC708 |
| --- | --- | --- |
| GREEN | complete report, TC645 GREEN, GUID present at the bound commit, commit on main | pass |
| RED | the same report with TC645 RED | fail |
| RED | the same report bound to `origin/main~20` (`7d48e32`), which predates CHG51 and does not hold TC645 | fail |
| UNKNOWN | no report supplied | todo |
| UNKNOWN | report not bound to a commit | todo |
| UNKNOWN | report with `complete: false` | todo |

With TC705 and TC708 both GREEN, the DO may start once this amendment is approved.
