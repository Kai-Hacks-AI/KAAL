# Skill setup: Architecture

Each element names, in brackets, the Requirements it answers.

- **core/A80** [core/F158, core/F159, core/F160, core/N37]: The expectation is a new Definition, `payload/core/Skill-Setup.md`, named by `CASE.md` as the Skills expectation for the setup surface, beside `Skill-Script-Contract.md`, which it uses for the command's exit and report. A pure judge, `judgeSkillSetup`, in `src/skill-setup.ts`, takes the supplied facts (manifest `bin` and `scripts`, README and `AGENTS.md` text, an optional observed run) and returns findings by rule: `command`, `lifecycle`, `readme`, `agents`, `run`. It reads no file and runs nothing; Hosting-based collection and enforcement belong to Engineering.

## Design questions

| Question | Recommendation |
| --- | --- |
| **Q1.** README only, or AGENTS.md too? | **Both.** The README reaches humans. `AGENTS.md` is what an agent that has the package reads, so it must carry the command. |
| **Q2.** A `postinstall` script that installs the Skill? | **No.** It is discouraged, often disabled, and runs without the consumer choosing. The command is deliberate. |
| **Q3.** Where does the command live? | **In each package**, as one more `skill install` subcommand of its own command, so no package depends on another or on Core. |
| **Q4.** Is the install an Installation Contract concern? | **Yes for what is written** (lifecycle, record, catalogue, `surface`); this PLAN adds only the invocation surface. |
