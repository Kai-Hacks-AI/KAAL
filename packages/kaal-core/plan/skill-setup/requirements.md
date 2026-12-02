# Skill setup: Requirements

Each Requirement names, in brackets, the Intents it serves.

## Functional

- **core/F158** [core/I59]: Core's CASE states the expectation: a package that delivers a Skill exposes one command, of the common shape `<package command> skill install`, run by the consumer on purpose. It installs the package's Skill where agents discover it, by the lifecycle of the Installation Contract (install only where absent, keep a modified file and report it), so a second run changes nothing. It follows the Skill Script Contract (exit 0, 1 or 2, and one JSON object with `--json`). It is run only when invoked: no `install`, `postinstall` or `prepare` script of the package runs it.
- **core/F159** [core/I59]: The package's README and its shipped `AGENTS.md` each name that command and say that the Skill is not installed until it is run. The expectation says once where each states it, the same for every package, and the two agree.
- **core/F160** [core/I59]: The contract distinguishes a declared command from an observed installation. A manifest `bin` or script declares that a command exists and proves nothing about its behaviour. Behavioural conformance is established only by evidence of an actual invocation: the command was run in a scratch project, exited by the Skill Script Contract, installed the Skill, changed nothing on a second run, and kept and reported a file the consumer had modified. The contract names this evidence record and the facts it carries. Where run evidence is missing, behavioural conformance is UNKNOWN, never PASS and never a verified absence. Core states the contract and the evidence record and judges conformance from supplied facts with a pure judge of its own contract; it never runs the command (Testing supplies the observation, Engineering composes and enforces).

## Non-functional

- **core/N37** [core/I59]: Symmetric and independent. The shape is the same for every package whatever its name. A capability implements it without importing Core, and Core, which defines the expectation, does not run any package's setup command.
