# DO CHG10 - The BOOTS command is a script of its Skill

## What changed

- The command moved from `13-source/kaal.ts` to `13-source/skills/kaal-boots/scripts/kaal.ts`; the Skill source moved from `skills/kaal-boots/` to `13-source/skills/kaal-boots/` and is declared in `kaalBuild.skill`, as SHARES' is. `bin.kaal` is `skills/kaal-boots/scripts/kaal.js`; nothing is left in `dist/` (the package `files` no longer lists it). The CASE standard is read from `../../../case/` of the installed script.
- The ambient SHARES declarations moved to the Skill's `libs/shares.d.ts`, because PACKAGES compiles a declared Skill on its own, and the project excludes `13-source/skills`.
- The Skill installs BOOTS with `npm install --save @kaihacksai/kaal-boots` and says why (REQ13). It also says where SHARES and its check are, because they now travel inside the Skill folder, and that the command's result path is in `detail.path`.
- README and AGENTS.md invoke the command by its new path. Command behaviour is untouched.
- Rehearsal `20-learnings/rehearsals/RH1/runs/261208-01` replaces 261206-02, because the digest of the shipped Skill changed.

## Rc.0 critical path (corrects the PLAN)

The PLAN said CHG10 was outside the rc.0 critical path and that the rc.0 path worked with today's entry point. That is no longer true. PACKAGES CHG19 (on main) places a bundled dependency inside the Skill, while the command was still `dist/kaal.js`, so the packed BOOTS could not find `@kaihacksai/kaal-shares` and every Case that installs it failed (TC1, TC2, TC15, TC17 to TC20 were RED on main). CHG19 exposed a dependency-resolution defect; CHG10 restores the installed command's function before the release, so it sits on the rc.0 path, and CHG9's BLK1 (Cases GREEN on main) includes TC37 and TC38. Amendment 2 (#4512) also moved the Cases that locate the bundled SHARES, read the Skill source and take its digest.

## Evidence

1. Cases, run on Node 24 against this collector's own PACKAGES (main c3a14161, CHG18 and CHG19 in): TC1, TC2, TC3, TC4, TC15, TC17, TC18, TC19, TC20, TC23, TC37 and TC38, 12 of 12 GREEN. TC37 includes the Skill folder copied alone to a fresh place and run with `scripts/kaal.js help`.
2. Rehearsal 261208-01 (Sonnet, N=1, Skill only, three runs of the amended Skill; the third is recorded). The first two found that the SHARES check was not reachable from the consumer root and that the Skill's paths were unclear; the Skill was fixed and the run repeated. The recorded run passes all six tasks, including the SHARES check inside the Skill on all three results.

## Open

- `13-source/skills/kaal-boots/libs/shares.d.ts` is carried into the Skill; it goes when SHARES ships type declarations (SHARES CHG4, REQ13).
- The CASE standard (`case/`) stays at the package level, outside the Skill. Pick reports it as outside the Skill (report only), and `kaal init` from a Skill copied alone cannot find it. Moving it inside is a separate Change, and the PLAN does not cover it.
- CHG11 (HOSTS adoption) will need HOSTS to travel inside the Skill the same way, and changes the same file.
