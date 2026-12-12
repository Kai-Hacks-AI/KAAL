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
