# PLAN CHG10 - The BOOTS command is a script of its Skill

## Intent

A Skill has its scripts, and `dist/` is only where Pick prepares the pack (Pick, Pack, Ship, Confirm). The Owner decided this on 7 Dec. BOOTS' entry point is `dist/kaal.js`, outside its Skill, so it diverges from the LASER convention. The external evaluation (Antigravity, 261207-01) also found that installing another tarball prunes a BOOTS installed with `--no-save`, which the Skill does not warn about. The Owner said to fix both.

## Current and target

Today `package.json` has `bin.kaal = dist/kaal.js`, the Skill and README call `node_modules/@kaihacksai/kaal-boots/dist/kaal.js`, and the Skill does not say how to install BOOTS persistently. Target (REQ12, REQ13): the compiled command is `skills/kaal-boots/scripts/kaal.js` in the packed BOOTS, `bin.kaal` points to it, the documents invoke it by that path, no entry point is left in `dist/`, and the Skill installs BOOTS with `--save` and says why.

## Test Cases

TC37 (REQ12) goes through the packed BOOTS only: its `package.json` `bin.kaal` is `skills/kaal-boots/scripts/kaal.js`, that file is in the tarball, no `dist/kaal.js` is, and running `kaal help` from the installed bin exits 0. TC37 also copies the Skill folder alone to a fresh place and runs `scripts/kaal.js help` from there, so a Skill-only copy must work (the Owner's distribution standard: a package that delivers one Skill keeps all its capability-specific content in that Skill; PACKAGES CHG19 owns the standard, CHG18 the Pick and Pack support). TC38 (REQ13) reads the Skill: it holds an `npm install --save` line for BOOTS and no `--no-save`. REQ13 is package-manager neutral (persistence is the requirement); TC38 verifies the npm form only, which is the current implementation and needs no other package manager. TC38 checks that the documented step exists, which is thin evidence; the behavior it guards is the package manager's, so the Case stays minimal. Both are RED today.

## Scope

PLAN only. The DO waited for PACKAGES CHG18, which is on main. It moves the source under `13-source/skills/kaal-boots/scripts/` with the Skill declared in `kaalBuild.skill` (as SHARES does), updates `bin`, the Skill, README and AGENTS.md. It touches no behavior of the commands, so TC1 to TC4, TC15 and TC17 to TC20 stay GREEN unchanged. Not here: how a Skill that ships a library keeps it when installed elsewhere (PACKAGES, LASER libs), the same move for SHARES (`bin` is `dist/cli.js` there), and the registry collector (C5), which changes the same file and aligns later.

## Amendment 2 (8 Dec): the Skill is complete, so its Cases follow it

Found while preparing the DO. PACKAGES CHG19 is on main and places a bundled dependency inside the Skill (`skills/kaal-boots/node_modules/`). BOOTS' command is still `dist/kaal.js`, outside the Skill, so the packed BOOTS cannot find SHARES and every Case that installs it fails. CHG10 is therefore not optional for rc.0: it restores the installed command's function before the release, and CHG9's BLK1 (Cases GREEN on main) includes TC37 and TC38.

Three Cases locate things that REQ12 moves, so they change here, before the DO, and nothing else about them does:

- The Cases' fixture and TC20 find the bundled SHARES inside the Skill folder of the installed BOOTS (`skills/kaal-boots/node_modules/@kaihacksai/kaal-shares`), not at the package level. TC20 also reads the declaration (SHARES is a dependency and is bundled) from the source manifest, because PACKAGES leaves no dependency in the delivered manifest of a package whose Skill carries the library. What TC20 asserts (SHARES declared and bundled, identity with the verified tarball, documents point to SHARES) is unchanged.
- TC38 reads the Skill from its source, `13-source/skills/kaal-boots/SKILL.md`, because the Skill is declared in `kaalBuild.skill` like SHARES' and no longer sits at `skills/kaal-boots/` in the source.
- TC23 takes the digest of the Skill as an agent finds it after installing the packed BOOTS (compiled script and carried library included), not of a source folder that no longer exists. A Skill change, or a change of its compiled script or library, therefore needs a new rehearsal run, as before.
