# Package scope: Requirements

Each Requirement names, in brackets, the Intents it serves.

## Functional

- **core/F154** [core/I57]: `packages/kaal-core/package.json` is named `@kaihacksai/kaal-core`. `version` and `private` are unchanged. Inside the package, every import, `exports` reference, workspace script, README line, document, Skill and `AGENTS.md` that names the old package names the new one. They are found by searching the package for the old specifier, not from a list that is kept (RIGID). History notes under `plan/` that record the old name are not rewritten.
- **core/F155** [core/I58]: The package packs with `npm pack`, which publishes nothing, installs from the tarball into a scratch project under the name `@kaihacksai/kaal-core`, and every entry point its manifest declares loads there. In that project the old name `kaal-core` does not resolve: importing it fails with the registry's or the resolver's own error, never a different package.
