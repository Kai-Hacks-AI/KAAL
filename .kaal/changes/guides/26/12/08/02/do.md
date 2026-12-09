# DO - GUIDES in TypeScript, built by Pick

The DO is [#4396](https://github.com/Kai-Hacks-AI/KAAL/pull/4396), on the PLAN [#4319](https://github.com/Kai-Hacks-AI/KAAL/pull/4319) and the freshness SYNC [#4393](https://github.com/Kai-Hacks-AI/KAAL/pull/4393). Behaviour does not change.

## What changed

The Skill source moved to `13-source/skills/kaal-guides/` (`SKILL.md`, `references/`, `evals/`, `scripts/*.ts`, types only). The package gained a `tsconfig.json` (`erasableSyntaxOnly`) and a `kaalBuild` declaration (TypeScript, Skill `kaal-guides`); `bin` names the built `skills/kaal-guides/scripts/kaal-guides.js` and `files` ships `AGENTS.md` and `skills/`. The command finds the rules suite and its reporter beside itself by its own extension (`.ts` from source, `.js` once built). `shares.d.ts` declares the five calls GUIDES uses from the bundled SHARES, which ships no types. Cases and fixtures are `.ts` with ids, guids and `verifies` kept, and `npm test` runs them. They run against the Pick-built package (`fixtures/built.ts`: a Pick `dist` named by `KAAL_GUIDES_DIST`, else Pick runs on the package).

## Verified

Pick builds the package and the built command verifies a demo Skill (PASS). `npm test`: 24 pass, 0 fail, 3 todo. The three todo are the block Cases that read an Observer report (CHG3 BLK1, CHG4 BLK1, CHG5 BLK1), UNKNOWN by design without a bound report. The CHG5 gap and target Cases (TC19 to TC22) went from RED to GREEN, and CI's `verify kaal-guides` moved from FAIL (exit 1) on the SYNC to UNKNOWN (exit 2) on the DO.
