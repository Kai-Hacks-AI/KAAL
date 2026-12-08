# PLAN - kaal-shares CHG4: the Skill carries its own command and library

## Why

The Owner decided that a Skill has its scripts. Executables live in the Skill's `scripts/` and its libraries in `libs/` (LASER), and `dist` is only the place where Pick prepares the pack. SHARES still ships its command and library at the package level (`dist/cli.js`, `dist/index.js`) beside a Skill that only carries guidance. That diverges: the Skill is not self-contained and the package needs a runtime folder the Skill does not own.

## What

Two requirements (REQ13 added by amendment), no new capability and no new dependency. REQ1 to REQ11 and NFR1 are unchanged.

- [REQ13](../../11-requirements/REQ13.md) (amendment): the library ships its type declarations, a need Engineering reported (#4263). It fits here because the library's path changes in this Change. The declared build emits `.d.ts` with the compiled Skill (`declaration` in the project's options), and `exports` names them as `types`.
- [REQ12](../../11-requirements/REQ12.md): the command and the library are part of the Skill. The built package holds `skills/kaal-shares/scripts/` (the command) and `skills/kaal-shares/libs/` (the library); `package.json` `bin` and `exports` point there; the tarball has no `dist/` folder; the npm name `@kaihacksai/kaal-shares`, the bin name `kaal-shares` and the import specifier are unchanged.

## Current and target

| Gap | Current (main) | Target | Case |
|---|---|---|---|
| [GAP13](gaps/GAP13-executables-in-the-skill.md) | `bin` is `dist/cli.js`, `exports` is `./dist/index.js`, `files` lists `dist/`; the Skill carries guidance only. | Command and library live in the Skill (REQ12). | TC414 (change), TC313 (target) |
| [GAP14](gaps/GAP14-no-type-declarations.md) | The tarball ships JavaScript only; strict TypeScript consumers fail with TS7016. | Declarations ship beside the library and the manifest names them (REQ13). | TC416 (change), TC314 (target) |
| [GAP15](gaps/GAP15-check-reads-files.md) | `check <result.json>` reads a file through `node:fs`. | `check` reads one result from standard input; no file, path, OS or spawn module (REQ14). | TC430 (change), TC315 (target) |
| [GAP16](gaps/GAP16-external-eval-in-evals.md) | `evals/external.json` sits beside `evals.json`; GUIDES flags it (EVALS_LAYOUT). | The definition ships as `references/external-eval.json`; `evals/` holds only `evals.json` and `files/` (REQ15). | TC431 (change), TC316 (target) |
| [GAP17](gaps/GAP17-self-check-interface-unstated.md) | Nothing states how a capability's self-check is invoked or what its outcomes mean. | `kaal-<x> verify self` and the outcome semantics are in the shared help and `selfCheckHelp()` (REQ16). | TC432 (change), TC317 (target) |
| [GAP18](gaps/GAP18-failed-invocation-indistinct.md) | A consumer cannot tell a failed invocation from a reported FAIL. | `interpretRun` separates them; a failed invocation is `ERROR` (REQ17). | TC433 (change), TC318 (target) |
| [GAP19](gaps/GAP19-no-verify-self.md) | Nothing tells whether the deployed SHARES is operational. | `kaal-shares verify self` runs the shipped self-check Cases and reports one result (REQ18). | TC435 (change), TC319 (target) |
| [GAP20](gaps/GAP20-check-verb.md) | The testing command is `check`. | It is `verify result`, no alias (REQ19). | TC436 (change), TC320 (target) |

| Block | Need | Case |
|---|---|---|
| [BLK1](blocks/BLK1-skill-only-build.md) | A declared build whose TypeScript lives only in the declared Skill folder yields a receipt and a built package with the compiled Skill. | TC415 |

All Cases are RED today. They observe the built package through its manifest and the files it lists, and never reach another package.

## The move (DO)

- Source: `13-source/index.ts` goes to `13-source/skills/kaal-shares/libs/index.ts`, `13-source/cli.ts` to `13-source/skills/kaal-shares/scripts/cli.ts` (imports `../libs/index.ts`, rewritten by the build). The compiled JS lands beside them (PACKAGES REQ10).
- `package.json`: `bin` `skills/kaal-shares/scripts/cli.js`, `exports` `./skills/kaal-shares/libs/index.js`, `files` loses `dist/`. The Skill's `SKILL.md`, `npx kaal-shares help` and `import ... from '@kaihacksai/kaal-shares'` stay valid and unchanged.
- Cases of CHG1 to CHG3 keep verifying the same requirements. Only their locating helper (`support.ts`) follows the manifest to the new built location. That is a locating detail, not a requirement change.
- The release readiness record and AGENTS.md are updated in the DO.

## Consumers

TESTS, PACKAGES, DETECTS, BOOTS and GUIDES bundle SHARES as a vendored tarball (`vendor/*.tgz`, `file:` dependency, `bundleDependencies`) and import `@kaihacksai/kaal-shares`. Specifier and bin name do not change, and a consumer's pinned tarball keeps its own copy, so nothing breaks. A consumer refreshes its vendored tarball in its own Change. This Change touches no other package's folder, performs no WIRE and publishes nothing; the version stays `0.0.1-rc.0` (unpublished).

## Risk

PACKAGES' declared build compiles the whole project first and refuses a build with no emitted JavaScript, and then refuses a Skill folder that already exists in the output. With all TypeScript inside the Skill, both fail. That is BLK1, a need for PACKAGES, not something SHARES works around. The DO starts once BLK1 is green on main. If PACKAGES prefers another route, a narrow amendment restates the block.

## Amendment note (CPO on #4255)

The Skill must be portable on its own, not only as part of the package with its root manifest. REQ12 and TC313 now copy the Skill folder alone, with no root `package.json`, and run it. How the Skill carries what its compiled JavaScript needs (for example module type) is the DO's choice and stays inside the Skill folder.

## Amendment note (Kai: no file handling outside HOSTS)

SHARES does no file handling; that belongs to HOSTS alone, and SHARES keeps no runtime dependency on HOSTS. REQ14 and GAP15 make `kaal-shares check` read one result from standard input, so the command imports no `node:fs`. The library was already pure. A consumer that needs a file reads it (through HOSTS) and passes the text in. This supersedes the input form of REQ4 (`check <result.json>`): in the DO, REQ4's text, the CHG1 Case that calls `check` with a file, the help text, `SKILL.md` and the evals follow to the standard-input form. Per the Owner there is no backwards-compatibility burden. TC315 (target) and TC430 (change) are RED today.

## Amendment note (Kai: LASER without exception)

`external.json` is an eval definition, not a result (arms, comparison, conformance checks, scope rules; its `record` note says results go to `20-learnings`), so it ships, but `evals/` is for agentskills.io evals only. REQ15 and GAP16 move it to `references/external-eval.json` with unchanged content. In the DO the following follow, with no loss of capability: the source file moves; the CHG3 locating helper (`evalFiles()`) and the Cases that find the definition by its `external` mark read `references/` as well; `RH2/run-spec.json` names the new path; `AGENTS.md`, RH2.md and the readiness record name it. Past run records keep the path they ran against (history is not rewritten). The Skill digest changes, so RH1 is re-recorded (TC310), already planned. TC316 (target) and TC431 (change) are RED today.

## Amendment note (Kai: the self-check interface in rc.0)

Kai accepted the SHARES proposal (`/mnt/project-files/shares/proposal-uniform-self-check-and-target-check.md`): SHARES owns only the common interface of `kaal-<x> verify self`, never which capabilities implement it. REQ16 states the invocation and the outcome semantics in `help` and `selfCheckHelp()`; a missing bundled dependency that is established missing is FAIL, UNKNOWN only when the fact cannot be established. REQ17 answers the CPO concern: a capability that cannot start produces no result, so the contract promises none. `interpretRun` lets a consumer tell a failed invocation (no or invalid result line, exit outside 0 to 3 or differing from the result) from a reported FAIL; a failed invocation is `ERROR`. Whether a deployed capability runs its self-check Cases itself or the consumer composes `kaal-tests` is TESTS' and PACKAGES' decision, stated as BLK2 and not guessed. A `kaal-shares verify self` command for SHARES' own Skill waits for BLK2; if it is answered in time, a further narrow amendment adds it. TC317 and TC318 (target) and TC432 and TC433 (change) are RED today; TC434 is UNKNOWN.

## Amendment note (Kai's answers: runner, `verify self` in rc.0, verb)

Kai decided the runner question: `verify self` always runs its Cases with Node's test runner (BLK2 is answered by that decision and removed; a block is a need and this need is met). `kaal-shares verify self` is in rc.0 (REQ18), not after. Kai's rule, a command that tests uses `verify`, makes `kaal-shares check` become `kaal-shares verify result` (REQ19), no alias; consumers migrate once, together with the standard-input change (REQ14). Kai's direction on the Observer question: kaal-tests is a contract and a guide, not a dependency. `verify self` follows the kaal-tests concepts (Cases that verify a guid, GREEN, RED or UNKNOWN, an Observer-shaped report in `detail`) and imports nothing from TESTS and never calls it; a consumer that has `kaal-tests` may observe the same Cases with it. Node's `run` from `node:test` is used, so SHARES still imports no file-system, path, OS or process-spawning module. TC319 and TC320 (target) and TC435 and TC436 (change) are RED today.

## Amendment note (Case alignment found while starting the DO)

Three CHG4 Cases (and one CHG2 Case, below) were written before the amendments that followed them and contradict the requirements as they now stand. No requirement text changes and no Case is weakened; each Case verifies the same guid.

- TC313 (REQ12) and TC315 (REQ14), and the change Case TC430 (GAP15), call `kaal-shares check`. REQ19 retired that verb (wrong usage, no alias) and REQ14 removed the file argument. They now call `kaal-shares verify result` and pass the result on standard input. TC313 still proves that the command works from the Skill folder alone.
- The CHG2 Case for the Skill (REQ8) looks for the verbs the Skill points at, `check` and `help`. The Skill is among the consumers REQ19 says follow in the DO, so it now looks for `verify result` and `help` and calls `verify result --help`.
- TC315 scanned every JavaScript file under `skills/` for file, path, OS and spawn imports. REQ14 says the library and the command import none, but the Skill's evals ship a sample command (`evals/files/sample-command.mjs`) that reads a file on purpose, as the subject of the eval. TC315 now scans `libs/` and `scripts/` of the Skill, which is what REQ14 states. The sample command is unchanged, so the eval behaves as before (Kai: preserve its evaluation behaviour).

## Amendment note (CPO on #4338: Case identity)

The self-check report must identify a Case by its own guid, as `kaal-tests/observer@1` does, and name what the Case verifies separately. The first DO keyed `detail.cases` and `detail.execution` by the guid of the requirement a Case verifies, and TC319 only checked that the keys were guid-shaped, so it could not see the defect. REQ18 now says it explicitly (Cases keyed by their own guid, `execution` also allows `not-run`, a `verifies` section names the targets), and TC319 reads the guid and `verifies` from the front matter of the shipped Case files and asserts the report against them. No requirement is weakened; the Case is strictly stronger.
