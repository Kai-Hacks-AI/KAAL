# KAAL package standard

Pick qualifies the selected contents of one source package.

- The root contains `package.json`, `README.md`, and `LICENSE`. The manifest identifies the name, version and license and explicitly lists shipping contents in `files`. A package with `private: true` is distributed privately.
- npm's dry-run inventory shows the intended tarball. Literal paths included by `files` and each declared executable must be present in that inventory.
- A package that ships skills places them under `skills/<skill>/`, with `SKILL.md` delivered. The skill's `scripts/`, `references/`, and `assets/` may accompany it. KAAL GUIDES checks skill conformance.
- Source-side verification under `test/` or `15-test/` stays outside the tarball.
- A Skill ships as a whole folder, `skills/<skill>/`, with `evals/` definitions and files included. Pick keeps no list of names: the tarball holds what `files` declares. Evaluation results and run evidence live in the repository's learnings folder, which the GUIDES convention keeps outside the Skill and which never enters `dist` unless declared.
- A package has one version identity: its SemVer and a content digest. The SemVer is the manifest `version`, else the SemVer of the Git tag on HEAD (`<name>@<semver>`, `v<semver>` or `<semver>`), else `0.0.0`; Pick stamps it into the shipped `package.json`, so a package without a version still packs. The digest is the `contentIntegrity` of the shipped files. Pick reports `identity {version, digest}`, Pack carries it unchanged, and the tarball holds it as `identity.json` at the package root, outside the digest it states. A consumer such as BOOTS reads that plain file and derives no identity of its own. A package must not ship its own `identity.json`. Elements the package delivers inherit this identity.

A successful Pick creates a fresh `dist/` containing the selected release files at their intended package paths. The sibling `pick.json` receipt records those paths, per-file integrity and the content digest. The digest covers the sorted paths and file digests. Pack checks the selected paths and bytes against the receipt before building the tarball.

## Declared TypeScript build

A package may declare a TypeScript build in its manifest:

```json
{
  "kaalBuild": {
    "language": "typescript",
    "project": "tsconfig.json",
    "output": "runtime"
  }
}
```

The project's configuration selects its source inputs and their relative layout. Pick places the emitted tree under the package-relative `output` directory. Declare the emitted paths in the manifest's release contents and executable entries. PACKAGES supplies its own pinned TypeScript compiler and records its name and version. Pick rewrites relative TypeScript imports to their JavaScript equivalents and qualifies the emitted JavaScript with the other selected release files. `pick --compiler <directory>` takes the whole build toolchain from a `node_modules` directory (the toolchain packages with their dependencies, as an install leaves them) instead of the bundled one: every toolchain package PACKAGES pins and bundles (today `typescript`, and `@types/node` once REQ9 lands) must be present at its pinned version, so a wrong or missing toolchain can be supplied for negative verification through the public command. PACKAGES also supplies a pinned `@types/node`, so a build can use Node's modules and globals without local typings. Pick records its name and version beside the compiler, and a project that declares its own `types` keeps them. A failed build leaves no successful receipt. A package without a build declaration uses the existing copy behavior.

## The consumer AGENTS.md

A package has two different `AGENTS.md`: the development one at the root of the source package guides the agents that work on it, and the consumer one guides the agents that use the delivered package. The invariant is that a development `AGENTS.md` is never delivered as consumer guidance. A package declares the source of its consumer file next to its Skill:

```json
{
  "kaalBuild": {
    "language": "typescript",
    "project": "tsconfig.json",
    "output": "runtime",
    "skill": { "name": "kaal-example", "source": "13-source/skills/kaal-example" },
    "agents": { "source": "13-source/agents/AGENTS.md" }
  }
}
```

Pick copies `agents.source` unchanged to `dist/AGENTS.md`, a sibling of `skills/`, replacing the development file, and the receipt covers it. `files` lists `AGENTS.md` so the tarball holds it. A missing source, a source that is not a regular file, one outside the package, or the root `AGENTS.md` itself yields no successful receipt. A package that delivers an `AGENTS.md` without the declaration is a legacy delivery: Pick keeps its verdict and exit code and lists an `advisories` entry in its report. Refusing it is a separate decision of the Owner.

## The evidence of a delivery

A delivery leaves three evidence files in the repository, in the folder of the release, `02-releases/<major>/<minor>/<patch>/[<prerelease>/]` (for example `02-releases/0/0/1/rc.0/`), beside the `release.md` that RELEASES keeps there:

- `authorization.json`: the Owner's authorization of the exact artifact, committed before staging.
- `receipt.json`: the Ship receipt. Ship writes it as soon as npm has answered, a refusal included, and never overwrites it. It does not depend on Confirm.
- `confirm.json`: Confirm's result, kept whatever its outcome.

This evidence is kept in the repository and is never shipped: Pick finds a package whose selected content includes anything under `02-releases/` needs-fix and names the file.
