# Skill script contract: Intent

This is `core/C276`, a PLAN Change. It ships no code. A DO turns its planned tests GREEN. The id is provisional until Release confirms it.

A Skill may carry scripts. BASS puts them at the most deterministic level: what must repeat exactly becomes a script. `core/C52` gave the Skill its folder shape (a `SKILL.md` router, `references/`, `scripts/`, `assets/`), and the Skill's own format and its checker belong to Engineer Skill (core/N13). No one states how an agent-facing command behaves. Each package invents its own: a name, an exit code, whether it speaks JSON, how much it says when it succeeds or fails, and how it reads files. The first concrete need comes from the Controls package for npmjs, where six shims have no common shape, and more packages will follow.

Kai's direction is that Core defines the expectations for Capabilities, Agents, Skills and Exchanges, and that capabilities meet them without a dependency on Core. Engineering uses the expectations and keeps the other capabilities compliant, so the package itself never takes the dependency. This Change gives the Skill expectation for its scripts.

- **core/I54.** A Skill's agent-facing commands behave alike in every capability: one way to name them, one exit contract, one machine-readable form, one verbose report on success and on failure that gives the cause and the corrective action, and one way to read files, through Hosting. An agent that learned one command can use any other.
- **core/I55.** A capability meets the contract without depending on Core. The contract is stated once by Core, as a Definition that sits beside the Skill standard, and as one pure judge that any capability's own Cases, or Engineering's check, can apply to a command's observed report. Nothing is imported by the package under judgment.

Not in this Change: the Skill folder shape (core/C52), the format of `SKILL.md` and its checker (Engineer Skill), the Agent level `dist/AGENTS.md` (Engineering), the enforcement itself (an Engineering check, below), the file reads through Hosting (Hosting's, D5), and the Case form for "a failure explains itself" (Testing). It rewrites no existing script.
