# KAAL BOOTS

From the consumer workspace, install an Agent Skill shipped by a local npm dependency.

```sh
kaal install <package> <skill> --skills-dir .kaal --instructions AGENTS.md
```

BOOTS copies `node_modules/<package>/skills/<skill>/` to `<skills-dir>/<skill>/` and appends a relative link to its `SKILL.md` in the designated instructions file. The consumer selects both paths relative to its working directory. Repeating the invocation reuses an identical deployment and its link. If a different Skill is already present at that path, the consumer can choose a different destination.

Deliver the KAAL CASE standard (Capability, Agent, Skill, Exchange) and register it in the consumer's agent instructions.

```sh
kaal init [--dir .kaal] [--instructions AGENTS.md]
kaal init <package> [--dir .kaal]
```

Show the commands and their usage with `kaal help` (also `kaal --help`, `kaal -h` and `kaal` without arguments).

Every command except `help` answers with the common command contract of [`@kaihacksai/kaal-shares`](https://www.npmjs.com/package/@kaihacksai/kaal-shares), which BOOTS bundles: one `kaal-shares/result@1` line on stdout and the exit status that contract defines. The contract itself, including its exit statuses and `help` convention, is documented by SHARES; check a result with the `kaal-shares check` command that travels inside the BOOTS Skill (the Skill gives its path). `help` is the exception: it prints usage text, not a structured result, as the SHARES help convention defines.

BOOTS owns the standard. A capability applies it without depending on BOOTS.

`kaal init <package>` installs a package that npm installed in the workspace into `.kaal/capabilities/<package>` as a capability, exactly as the package delivers it and without touching the agent instructions. `.kaal` is the installed truth: the capability stays there when the package leaves `node_modules`. A package that is not installed is refused, a repeat with the same content changes nothing, and different content already at the destination is refused.

`kaal init` writes the standard once. Repeating it with the same standard changes nothing. If the destination already holds a different standard, `kaal init` refuses and changes nothing. An explicit upgrade is outside this release (BOOTS C4); until it exists, the consumer removes the old `.kaal/case/` itself or chooses another `--dir`.

In a workspace with another `kaal` on its path, invoke BOOTS by its installed entry point.

```sh
node node_modules/@kaihacksai/kaal-boots/skills/kaal-boots/scripts/kaal.js install <package> <skill> --skills-dir .kaal --instructions AGENTS.md
```

Run the supplier Case with Node 24 and npm.

```sh
node --test packages/kaal-boots/11-requirements/TC1-install-and-discover.test.ts packages/kaal-boots/11-requirements/TC2-init-delivers-case.test.ts packages/kaal-boots/11-requirements/TC3-concepts-independent.test.ts packages/kaal-boots/11-requirements/TC4-apply-without-boots.test.ts packages/kaal-boots/11-requirements/TC17-results-pass.test.ts packages/kaal-boots/11-requirements/TC18-results-fail-and-error.test.ts packages/kaal-boots/11-requirements/TC19-help-through-shares.test.ts packages/kaal-boots/11-requirements/TC20-shares-bundled-and-referenced.test.ts
```
