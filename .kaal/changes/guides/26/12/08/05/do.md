# DO - GUIDES verifies a Skill in its place, and builds and tests itself

The DO is on the CHG7 PLAN and its amendments (the last one, [#4499](https://github.com/Kai-Hacks-AI/KAAL/pull/4499), follows main: HOSTS' runners, no `kaalTools`). Behaviour of `verify skill` outside a place does not change.

## What changed

- **Place.** The rules suite reads the place from the path and adds `PLACE_LAYOUT` (the Skill sits directly under `skills/`, not nested). It is renamed `skill-rules.ts`, run by the command by path and not discovered by `node --test`. The reference `skill-validity.md` gained the row.
- **Builds itself.** `typescript` 5.9.3 and `@types/node` 24.19.4 (exact, locked); `build` is `tsc -p tsconfig.check.json && tsc -p tsconfig.json --outDir dist` plus a copy of `SKILL.md`, `references` and `evals`, as in HOSTS. `test` is plain `node --test`.
- **Three scripts.** `test:source`, `test:changes` and `test:releases` are `node 02-changes/CHG7/blocks/run-*.ts` over the shared `discover.ts`, taken from HOSTS CHG9 with only the names adapted (a temporary bridge there too).
- **Validator.** No manifest key. Cases ask `needValidator` (`fixtures/validator.ts`): without the validator a Case is todo (UNKNOWN); with `KAAL_REQUIRE_VALIDATOR=1` it fails. The pin stays in Engineering's requirements file and workflow.
- **No path outside the package.** `fixtures/built.ts` builds the package's own `dist` (`npm run build`), or uses `KAAL_GUIDES_DIST`; it no longer runs PACKAGES by a repo-relative path.

## Verified

Validator installed. Plain `node --test`: 40 tests, 36 pass, 0 fail, 4 todo (the Observer-report block Cases, UNKNOWN by design). TC26 to TC31 and TC37 are GREEN, TC36 is withdrawn, and no validator Case is todo.

Execution coverage, each Case once, from the runner's own discovery (plain `node --test` lists 26 files; `discover.ts` split by folder): source 7, changes 19, releases 0; union 26, unique 26. Run: `test:source` 19 tests pass; `test:changes` 21 tests (17 pass, 4 todo); `test:releases` says an empty scope, exit 0. Each exits as its runner does.
