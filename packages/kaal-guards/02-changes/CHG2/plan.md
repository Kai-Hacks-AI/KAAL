# PLAN - kaal-guards CHG2: the Skill carries its own command and library

## Why

The Owner decided that a Skill has its scripts (Owner review of the GUARDS promotion, 12-07): the executables live in the Skill's `scripts/` and its libraries in `libs/`, and `dist` is only the place where Pick prepares the pack. GUARDS CHG1 ships the command and the library at the package level (`dist/cli.js`, `dist/index.js`) beside a Skill that only carries guidance. The Skill is not self-contained and the package needs a runtime folder the Skill does not own. Publication of GUARDS is withheld until this is aligned. No follow-up Change for this was in flight (SHARES CHG4 and BOOTS CHG10 do the same for their packages, and PACKAGES CHG18 is the build they all need).

## What

One new requirement, no new capability and no new dependency. REQ1 to REQ7, NFR1 and NFR2 of CHG1 are unchanged.

- [REQ8](11-requirements/REQ8.md): the command and the library are part of the Skill. The built package holds `skills/kaal-guards/scripts/` (the command) and `skills/kaal-guards/libs/` (the library); `package.json` `bin` and `exports` point there; the tarball has no `dist/` folder; the npm name `@kaihacksai/kaal-guards`, the bin name `kaal-guards`, the import specifier and every behaviour of CHG1 are unchanged. Only the command and the library move: the Agent guidance, the README and the licence stay package metadata.

## Current and target

| Gap | Current (CHG1, once promoted) | Target | Case |
|---|---|---|---|
| [GAP8](gaps/GAP8-executables-in-the-skill.md) | `bin` is `dist/cli.js`, `exports` is `./dist/index.js`, `files` lists `dist/`; the Skill carries guidance only. | Command and library live in the Skill (REQ8). | TC11 (change), TC10 (target) |

| Block | Need | Case |
|---|---|---|
| [BLK1](blocks/BLK1-skill-only-build.md) | A declared build whose TypeScript lives only in the declared Skill folder yields a receipt and a built package with the compiled Skill. | TC12 |
| [BLK2](blocks/BLK2-skill-carries-bundled-dependency.md) | A bundled dependency of a single-Skill package travels inside the Skill. | TC13 |

All Cases are RED today. They observe the built package through its manifest and the files it lists, and never reach another package. TC12 and TC13 read what the declared build produced and stay UNKNOWN or RED until PACKAGES delivers them (CHG18 for BLK1) and the build is exercised.

## The move (DO)

- Source: `13-source/index.ts` goes to `13-source/skills/kaal-guards/libs/index.ts` and `13-source/cli.ts` to `13-source/skills/kaal-guards/scripts/cli.ts` (imports `../libs/index.ts`, rewritten by the build). The compiled JavaScript lands beside them (PACKAGES REQ10). `shares.d.ts` moves with them.
- Skill portability, with no GUARDS-specific exception: the PACKAGES distribution standard says a package delivering a single Skill contains all its distributed capability-specific content within that Skill. The Skill therefore carries the bundled SHARES dependency inside itself (BLK2) and TC10 copies the Skill folder alone, with no manifest and no dependency beside it. Package portability (the whole tarball runs) is a different, weaker claim and is not what REQ8 states. Only the manifest, the licence and the Agent guidance stay outside.
- `package.json`: `bin` `skills/kaal-guards/scripts/cli.js`, `exports` `./skills/kaal-guards/libs/index.js`, `files` loses `dist/`. `npx kaal-guards help`, `register`, `trace` and `import ... from '@kaihacksai/kaal-guards'` stay valid and unchanged. The SHARES dependency stays a declared bundled dependency of the package, and the build places it inside the Skill.
- CHG1 Cases keep verifying the same requirements. Only their locating helper (`support.ts`: `bin()` and the Skill folder TC9 inspects) follows the manifest to the built location, which is a locating detail and not a requirement change.
- AGENTS.md, README and the release readiness record are updated in the DO.

## Consumers and order

No other package consumes GUARDS yet. SHARES stays a bundled dependency from the verified local tarball; SHARES CHG4 moves its own library into its Skill and a consumer refreshes its vendored tarball in its own Change, so this Change does not wait for it. This Change touches no other package's folder, performs no WIRE and publishes nothing; the version stays `0.0.1-rc.0` (unpublished). The collector is cut from main and the PLAN is promoted with its DO after CHG1 is on main. `protect <subject>` (run declared safeguards) stays a later Change, now CHG3.

## Risk

PACKAGES' declared build compiles the whole project first and refuses a build with no emitted JavaScript, and refuses a Skill folder that already exists in the output. With all TypeScript inside the Skill, both fail. That is BLK1, a need for PACKAGES (CHG18, #4257), not something GUARDS works around. Placing the bundled dependency inside the Skill is BLK2, also a need for PACKAGES; it is stated as a need only and is covered by the PACKAGES distribution standard (CHG19, #4261, REQ17 and its GAP2: the dependency is placed at `skills/<name>/node_modules/`), the same rule for every single-Skill package. The DO starts once BLK1 and BLK2 are green on main. If PACKAGES prefers another route, a narrow amendment restates the block.

## Scope

PLAN only. No DO, WIRE, ruleset or publication is authorized by this PLAN; publication stays withheld until this alignment is done.
