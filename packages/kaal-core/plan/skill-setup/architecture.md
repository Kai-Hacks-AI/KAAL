# Skill setup: Architecture

Each element names, in brackets, the Requirements it answers.

- **core/A80** [core/F158, core/F159, core/F160, core/N37]: The contract is a new Definition, `payload/core/Skill-Setup.md`, named by `CASE.md` as the Skills expectation for the setup surface, beside `Skill-Script-Contract.md`, whose exit codes and report it uses. It states the command shape, its lifecycle (the Installation Contract's), where the README and `AGENTS.md` name it, the declared-versus-observed distinction, and the setup evidence record (declared command, invocation exit and report, second-run change, modified-file outcome). Core ships no judge and no runner. A reference fixture package under `test/fixtures/skill-setup/` shows the contract is satisfiable and gives the Cases a real command to invoke. The reusable judging Control is Controls', fed by Testing's observations, composed by Engineering, with protection by Guard; each is its own Change.

## Design questions

| Question | Recommendation |
| --- | --- |
| **Q1.** README only, or AGENTS.md too? | **Both.** The README reaches humans. `AGENTS.md` is what an agent that has the package reads, so it must carry the command. |
| **Q2.** A `postinstall` script that installs the Skill? | **No.** It is discouraged, often disabled, and runs without the consumer choosing. The command is deliberate. |
| **Q3.** Where does the command live? | **In each package**, as one more `skill install` subcommand of its own command, so no package depends on another or on Core. |
| **Q5.** Does Core ship the judge? | **No.** Reusable judgement is Controls'. Core owns the contract and the evidence record, so Controls can build the judge against a stable definition without Core depending on anyone. |
| **Q4.** Is the install an Installation Contract concern? | **Yes for what is written** (lifecycle, record, catalogue, `surface`); this PLAN adds only the invocation surface. |
