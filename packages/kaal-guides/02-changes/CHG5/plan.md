# PLAN - GUIDES in TypeScript

## Intent

GUIDES moves from hand-written JavaScript to erasable TypeScript, the way SHARES and BOOTS already are: source in `13-source`, built by PACKAGES, Cases in TypeScript on `node --test`. Nothing about what GUIDES does changes. The point is one language, one build path (Pick then Pack) and no code that ships as written.

## Current and target

Current: the command and its helpers are `.mjs` files in `skills/kaal-guides/scripts/`, shipped as written, with no declared build and no `13-source`. Cases and their two fixture helpers are `.mjs`. They already use plain `node:test` and `node:assert/strict`, so no framework changes.

Target ([REQ6](../../11-requirements/req6.md)):

- `13-source/skills/kaal-guides/` holds the Skill source: `SKILL.md`, `references/`, `evals/` and `scripts/*.ts`. This is how SHARES carries its Skill (`kaalBuild.skill`), and PACKAGES' declared Skill build already compiles TypeScript inside it and lands it in `skills/kaal-guides/` of the built package.
- `package.json` declares `kaalBuild` (TypeScript, the Skill name and source), a `tsconfig.json` with `erasableSyntaxOnly`, and a `bin` that names the built script, `skills/kaal-guides/scripts/kaal-guides.js`. The `files` list keeps shipping `AGENTS.md` and `skills/`. The bundled SHARES stays as it is, with its types declared the way BOOTS does it.
- Cases and the shared fixtures are `.ts`, keep their ids, guids and `verifies` targets, and run on `node --test` on Node 24. Where a Case needs the command it runs the built one.
- The built package, not the source, is what is verified and shipped: the same `kaal-guides verify skill <location>`, the same result and diagnostics, the same Skill text.

## Gaps and blocks

| Id | What | Case |
|---|---|---|
| GAP1 | the source is plain JavaScript | TC20 |
| GAP2 | the Cases and fixtures are plain JavaScript | TC21 |
| GAP3 | the package has no compiled form (no tsconfig, `bin` names source) | TC22 |
| BLK1 | CHG4 is on main | TC23 |

Target Case TC19 verifies REQ6 by reading the package: the build and Skill are declared, the Skill source and scripts are TypeScript, no hand-written JavaScript code remains (eval fixtures and vendored files are data and are left out), and `bin` names the built script. All are RED today. TC23 reads a supplied Observer report for CHG4's command Case (TC12) and is GREEN only when that report is complete, shows TC12 GREEN with a succeeded execution, and is bound to a commit (supplied as `KAAL_OBSERVED_COMMIT`) that is on main and holds the CHG4 command Case. A green report alone proves nothing, because `kaal-tests/observer@1` carries no commit. A missing, incomplete or unbound report is UNKNOWN; a bound commit that is not on main, or has no CHG4 command Case, is RED. Behaviour is not retested here: the existing behavioural Cases (TC7, TC12 to TC18 and the rest) are preserved and must stay GREEN through the move, run against the built package, not the source. Status: BLOCKED until BLK1 is GREEN.

## DO

Move the scripts to `13-source/skills/kaal-guides/scripts/*.ts` with types only, no behaviour change. Move `SKILL.md`, `references/` and `evals/` into the Skill source. Add `tsconfig.json` and the `kaalBuild` declaration, point `bin` at the built script, and convert Cases and fixtures to `.ts` keeping their frontmatter. Build with Pick (PACKAGES' pinned compiler) and run the Cases against the built result. No new command, no dependency beyond the bundled SHARES, no wiring.

## Scope

The package's own language and build. The rules, the command and the Skill text are CHG4's and stay as CHG4 leaves them. The `20-learning` to `20-learnings` rename is a separate follow-up under PACKAGES' structure alignment. How CI builds and runs it is Engineering's.
