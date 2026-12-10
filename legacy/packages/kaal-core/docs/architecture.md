# kaal-core: Architecture

This document says how kaal-core is built. Each element names, in brackets, the Requirements it answers (see [Requirements](requirements.md)).

## Dependencies

```
build time:  kaal-graph (devDependency) --copies Node Form and identity--> dist/node/
run time:    kaal-core --> @kaihacksai/kaal-foundation, @kaihacksai/kaal-hosting, yaml
optional:    kaal-graph, installed beside kaal-core, for navigation and analysis
```

- **Foundation** (`@kaihacksai/kaal-foundation`) provides SHA-256. Every digest kaal-core computes or checks, Node ids included, is Foundation's.
- **Hosting** (`@kaihacksai/kaal-hosting`) is KAAL's only operating-system boundary (core/F88, core/A44). Every file read, staging step, guarded write, removal and process start goes through it. kaal-core makes no platform decision of its own.
- **yaml** is needed by the delivered Node support, which reads YAML 1.2 frontmatter.
- **Graph** (`kaal-graph`) is a build-time source only (core/F76–core/F80, core/A37). The build copies Graph's Node Form and identity into the package. No source file imports Graph, and a consumer never needs it installed.

Dependencies run one way: disciplines, then Core, then Graph and Hosting, with Foundation at the bottom. Core imports no discipline (core/N11, core/A17).

## Entry points

The package's `exports` lists these entry points, and nothing else resolves (core/F41, core/A19).

| Entry point | Module | Exports |
| --- | --- | --- |
| `kaal-core` | `index.ts` | `bootstrap`, `verify`, `loadEngine`, `evaluate`, `register`, `registerSkill`, `registerExtension`, `readContribution`, `catalog`, `capabilities` (deprecated), `payload`, `foundation`, `exportPayload`, `KaalError` |
| `kaal-core/frontmatter` | `frontmatter.ts` | `checkSchema`, `validate`, `isTypeName` |
| `kaal-core/installation` | `installation.ts` | `installationFormat`, `checkContract`, `checkRecord`, `register` |
| `kaal-core/agent` | `agent.ts` | `declaration`, `realize` |
| `kaal-core/realization` | `realization.ts` | `realizeIn`, `record` |
| `kaal-core/conformance` | `conformance.ts` | `installationConformance` |
| `kaal-core/id-claims` | `id-claims.ts` | `judgeIdClaims`, `nextClaim`, `idClaimLane`, `DEFAULT_CLAIM_ROOT` |
| `kaal-core/registration` | `registration.ts` | `assemble`, `REGISTRATION_TYPE`, `REGISTRATION_SCHEMA` |

The `kaal` command is `cli.ts`. It is the only way to reach the lifecycle: no entry point exports `upgrade` or `remove`.

## Modules

- **`node.ts`**: reads a Node through the delivered Node support (`#node/form`, `#node/node`), and defines `KaalError`. A Node's id is the SHA-256 of its exact bytes.
- **`payload.ts`**: the foundational payload shipped in `payload/`, and `foundation()`, the ids of the foundational Nodes.
- **`engine.ts`**: admission (core/A10, core/A11). `evaluate(files, { types })` returns `{ nodes, rejected, artifacts }`. A Node is admitted when its type resolves, by id with the name checked, to an admitted Node. A file whose `type` is a `<Capability>/<Type>` string is a typed artifact, given one of four states. `loadEngine` reads an Engine through Hosting.
- **`admitted.ts`**: Core's own index of admitted Nodes by name and id. It is a lookup, not navigation (core/F77).
- **`bootstrap.ts`**: `bootstrap`, `verify` and `exportPayload`. `verify` reports Nodes, typed artifacts and assembled registrations (core/A12, core/A28).
- **`register.ts`**: registers a contribution of one kind (capability, agent, skill or extension) as a whole. All checks run before anything is written, and Hosting publishes the contribution all or nothing.
- **`frontmatter.ts`**: the schema format and validator (core/A1–core/A4, core/A29). It is pure, and reading YAML is the delivered Node support's.
- **`installation.ts`**: the Installation Contract format, the record format and `register` into a record (core/A5, core/A14). Pure.
- **`conformance.ts`**: core/T10–core/T13 as reusable cases over any contract instance (core/A31). It imports only `installation.ts`, no test harness, and no runtime entry point imports it.
- **`agent.ts`**: Agent Realization planning and the placement table (core/A6, core/A15, core/A24). Pure. Skill files are deployed byte for byte.
- **`realization.ts`**: applies a realization plan through Hosting in one guarded reconciliation (core/A7).
- **`records.ts`**: reads installation records through Hosting. Internal.
- **`lifecycle.ts`**: `init`, `version`, `upgrade` and `remove` of `./.kaal`, planned by Core and applied by Hosting (core/A20–core/A23).
- **`id-claims.ts`**: `judgeIdClaims`, `nextClaim` and `idClaimLane`, which builds the claim's row for the fast lane's table for the consumer's folder (core/A69, core/A70). Pure. The folder, the first claimable numbers and the owner of each use are the adopter's.
- **`skill-script-contract.ts`**: `judgeScriptReport`, which judges one observed run of a Skill command against the Skill Script Contract Definition (core/A75). Pure, imports nothing, runs nothing. Exported as `kaal-core/skill-script-contract`.
- **`registration.ts`**: `assemble(registrations)`, pure (core/A25, core/A26, core/A39). It returns scopes, kinds, instances, findings, untraced instances, shared terms, and `outgoing(scope, id)`. `cycles` is `null`, and `incoming` and `reach` return `null`: unavailable without Graph, never empty.

## The payload

`payload/` holds `KAAL-KERNEL.md`, `AGENTS.md` and, under `core/`, the foundational Nodes `Node`, `KAAL Definition`, `KAAL Capability`, `KAAL Agent`, `KAAL Skill` and `KAAL Extension`, and the Definitions `CASE`, `LOVE`, `Installation Contract` and `Agent Realization`. `kaal init` materializes it into an Engine.

The Engine is found by content. Filenames and locations are not part of identity, so a Node keeps its id and type resolution wherever it is stored.

`installation.kaal.json` is Core's own Installation Contract (core/F42, core/A20). It maps each payload file to its target under `.kaal/`, catalogues the SHA-256 of each published content, and names Core's record, `.kaal/state/core/installation.json`. Core follows the format's rules for its own files: install only where absent, keep a modified file and report it, remove only an unmodified file.

## Delivered Node support

A Node's Form and identity are Graph's contract. The build copies Graph's `form.mjs`, `node.mjs` and their declarations byte for byte into `dist/node/`, and writes `dist/node/provenance.json` with Graph's version and each file's SHA-256 (core/F79, core/A38). The copies are never edited. Core reaches them only through its own subpath imports, which are not in `exports`, so a consumer cannot import them.

## Registration

A registration is a typed artifact of Core's Type `Core/Registration` (core/A25). Its frontmatter holds `holder`, `scope`, `kinds` (each with its `traces` rule and an optional `definition`) and `instances` (each with `id`, `kind` and `traces`). There is no field for incoming traces. `verify` validates each registration against `REGISTRATION_SCHEMA` and reports `assemble`'s result (core/A28). It fails only on a collision or on a finding of core/F50–core/F52 or core/F54, never on a cycle, an untraced instance, a shared term or Graph's absence (core/A39).

## Delivered tests and verification

- **Layout** (core/A33). The package ships `test/embed/`, kaal-core's own cases (one file for each loop: Intent, Requirements, Architecture and Code), which its own `npm test` runs against the installed copy, `test/verify.mjs`, `test/run.mjs` and the manifest `test/verify.json`. The delivered tests are plain `node:test` files that import kaal-core by its package name.
- **The runner** (core/A34). `npm test` is `node test/run.mjs`. In an installation, which it recognizes when the package directory sits directly in a `node_modules` directory, it runs `test:consumer` alone. In the source workspace it runs every declared `test:<name>` suite. An ambiguous or damaged layout, or a missing suite, is `cannot verify` before any suite runs.
- **The verifier** (core/A43). `test:consumer` is `node test/verify.mjs`. It checks every file against the manifest, then runs each delivered test file in a scratch directory, compares the cases that ran with the declared cases, and prints one execution record and one result line. Details are in [Testing](testing.md).
- **The OS boundary** (core/A44). The runner and verifier reach the host only through @kaihacksai/kaal-hosting and hash only through Foundation. The one exception is the verifier's scratch directory, made with Node's portable temporary-directory call and removed afterwards, because Hosting offers no scratch directory today.

## Id claims

- **core/A69** [core/F133, core/F134, core/F135]: The claim file is the shape of F133 and nothing else. Where the claim files live is the consumer's choice: Core proposes a default folder, `00-claims/`, which the consumer may override. `idClaimLane(folder?)` returns the row for the lane's table (release/C191) for the chosen folder, or null for a folder that is not a plain path ending in `/`: add only, the folder as its one root, name pattern `^([a-z]+-[1-9][0-9]*)\.json$` whose capture, the whole file name, is the uniqueness key. Two capabilities claiming one number write one path, and the second is refused. Whether the lane accepts the folder is Release's judgment of the row.
- **core/A70** [core/F136, core/F137, core/F138, core/F139, core/F140, core/N34]: `judgeIdClaims` and `nextClaim` are pure functions in `src/id-claims.ts`.
- **core/A71** [core/F137, core/F138]: The control that runs the judge on a Change is Change's, with the owner of each path from Engineering's ownership data. Activating the lane is the Owner's decision.

## Skill script contract

- **core/A75** [core/F147, core/F148, core/F149, core/F150, core/N36]: The contract has two parts that say one thing. `payload/core/Skill-Script-Contract.md` is the Definition, which is what a capability's author and agent read. `src/skill-script-contract.ts` is `judgeScriptReport`, which is what a Case or a check applies to an observed run. The Definition is the source: the judge states each rule once and cites the Definition's rule number in its finding, so the two cannot drift without a Case failing. The judge never runs a command, reads a file or imports a package.
- **core/A76** [core/F151]: The change is one condition in `src/skill-script-contract.ts`. After the verdict is read, in the text form or the `--json` form, an empty verdict is a finding of the existing rule `verdict` with the message that the report states no verdict. The set of rules stays `name`, `exit`, `verdict`, `shape` and `verbose`. The `verdict` rule of core/A75 already says a verdict that is not `PASS`, `FAIL` or `UNKNOWN` is a finding, and this makes a missing verdict one too. A report whose JSON is not one object stays a `shape` finding and is not also reported as a missing verdict. The Definition's text and the README need no change: rule 3 and rule 4 already say what must be reported.

The judge covers what one observed run shows: the command name, the exit code against the verdict, the report shape and its verbosity. It cannot see the script path, the `SKILL.md` declaration, the exported pure function, direct invocation, or reads through Hosting with no git. Nothing enforces those yet. Engineering's check for them needs its own PLAN.

## Release acceptance

The publisher packs kaal-core and its runtime dependencies, installs the tarballs into a clean temporary directory, and runs the installed `npm test` there (core/A35). Each KAAL package it depends on is renamed and made publishable by its own owner (core/A36).
