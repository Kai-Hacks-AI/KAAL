# Skill setup: Intent

This is `core/C326`, a PLAN Change. It ships no code. A DO turns its planned tests GREEN. It records the Owner's direction of 2 Dec 2026 on how a package's Skill reaches an agent.

An agent that installs a KAAL package gets code and documents. It does not get the package's Skill unless something puts it where the agent looks, and a README alone does nothing for an agent. Established practice is a command the consumer runs deliberately (`npx playwright install`, `npx husky init`), not a script that runs by itself when the package is installed, which is discouraged and often disabled.

- **core/I59.** Every KAAL package exposes one symmetric, deliberately run setup command that installs its Skill. The README, for humans, and the shipped `AGENTS.md`, for agents, both name that command, so a person or an agent that has the package is told how to get the Skill. No install lifecycle script runs it.

Core owns the contract, as a CASE expectation, and may own and implement the Controls specific to its own contracts, here a pure judge of conformance. Controls, as a capability, stays agnostic and supplies generic strategies, libraries, scripts and Skill guidance, reused where applicable; Testing supplies the observed evidence of a real run; Engineering composes and enforces it for KAAL, with delivery-specific Controls of its own; Capabilities implement the command without depending on Core.

Not in this Change: the observation tooling (Testing); any composition or enforcement (Engineering); any wiring; implementing the command in any package; any migration of an existing package; editing any capability's README or `AGENTS.md`; the Skill content itself; publication.
