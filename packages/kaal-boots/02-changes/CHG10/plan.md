# PLAN CHG10 - The BOOTS command is a script of its Skill

## Intent

A Skill has its scripts, and `dist/` is only where Pick prepares the pack (Pick, Pack, Ship, Confirm). The Owner decided this on 7 Dec. BOOTS' entry point is `dist/kaal.js`, outside its Skill, so it diverges from the LASER convention. The external evaluation (Antigravity, 261207-01) also found that installing another tarball prunes a BOOTS installed with `--no-save`, which the Skill does not warn about. The Owner said to fix both.

## Current and target

Today `package.json` has `bin.kaal = dist/kaal.js`, the Skill and README call `node_modules/@kaihacksai/kaal-boots/dist/kaal.js`, and the Skill does not say how to install BOOTS persistently. Target (REQ12, REQ13): the compiled command is `skills/kaal-boots/scripts/kaal.js` in the packed BOOTS, `bin.kaal` points to it, the documents invoke it by that path, no entry point is left in `dist/`, and the Skill installs BOOTS with `--save` and says why.

## Test Cases

TC37 (REQ12) goes through the packed BOOTS only: its `package.json` `bin.kaal` is `skills/kaal-boots/scripts/kaal.js`, that file is in the tarball, no `dist/kaal.js` is, and running `kaal help` from the installed bin exits 0. TC37 also copies the Skill folder alone to a fresh place and runs `scripts/kaal.js help` from there, so a Skill-only copy must work (the Owner's distribution standard: a package that delivers one Skill keeps all its capability-specific content in that Skill; PACKAGES CHG19 owns the standard, CHG18 the Pick and Pack support). TC38 (REQ13) reads the Skill: it holds an `npm install --save` line for BOOTS and no `--no-save`. REQ13 is package-manager neutral (persistence is the requirement); TC38 verifies the npm form only, which is the current implementation and needs no other package manager. TC38 checks that the documented step exists, which is thin evidence; the behavior it guards is the package manager's, so the Case stays minimal. Both are RED today.

## Scope

PLAN only. The DO waits for PACKAGES CHG18 (and so stays outside the rc.0 critical path). It moves the source under `13-source/skills/kaal-boots/scripts/` with the Skill declared in `kaalBuild.skill` (as SHARES does), updates `bin`, the Skill, README and AGENTS.md. It touches no behavior of the commands, so TC1 to TC4, TC15 and TC17 to TC20 stay GREEN unchanged. Not here: how a Skill that ships a library keeps it when installed elsewhere (PACKAGES, LASER libs), the same move for SHARES (`bin` is `dist/cli.js` there), and the registry collector (C5), which changes the same file and aligns later.

The release PLAN (CHG9) is not blocked: this Change does not need to land in rc.0, and the rc.0 path works with today's entry point. If the Owner wants it in rc.0, CHG9's BLK1 (Cases GREEN on main) simply includes TC37 and TC38.
