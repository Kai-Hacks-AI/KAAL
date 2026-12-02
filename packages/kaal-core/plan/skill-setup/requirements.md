# Skill setup: Requirements

Each Requirement names, in brackets, the Intents it serves.

## Functional

- **core/F158** [core/I59]: Core's CASE states the expectation: a package that delivers a Skill exposes one command, of the common shape `<package command> skill install`, run by the consumer on purpose. It installs the package's Skill where agents discover it, by the lifecycle of the Installation Contract (install only where absent, keep a modified file and report it), so a second run changes nothing. It follows the Skill Script Contract (exit 0, 1 or 2, and one JSON object with `--json`). It is run only when invoked: no `install`, `postinstall` or `prepare` script of the package runs it.
- **core/F159** [core/I59]: The package's README and its shipped `AGENTS.md` each name that command and say that the Skill is not installed until it is run. The expectation says once where each states it, the same for every package, and the two agree.
- **core/F160** [core/I59]: Core judges conformance from facts it is given and never reads a repository: the package manifest's `bin` and `scripts`, the README and `AGENTS.md` texts, and, where a run was observed, its exit and report. A fact not given is UNKNOWN, never PASS and never a verified absence.

## Non-functional

- **core/N37** [core/I59]: Symmetric and independent. The shape is the same for every package whatever its name. A capability implements it without importing Core, and Core, which defines the expectation, does not run any package's setup command.
