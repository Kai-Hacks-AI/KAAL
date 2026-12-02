# Skill setup: Testing

The planned outer tests live in `packages/kaal-core/test/plan/skill-setup.test.mjs`. They are immutable to DO and CHECK. They run as Cases in their permanent position and, under the Owner's ART decision, are to be executed unconditionally with RED observed as RED; until the transition lands they are run directly, as today, with no new skip, rename or inversion. Core runs a fixture command in a scratch directory with Hosting's file access; the judging Control and the observation tooling belong to Controls and Testing.

| Test | Checks | Loop |
| --- | --- | --- |
| core/T2259: the Definition `payload/core/Skill-Setup.md` states the shape (`skill install`, run on purpose, idempotent by the Installation Contract, the Skill Script Contract, never an install lifecycle script), the README and AGENTS.md duty, the ownership split and the evidence record; and `CASE.md` names it | core/F158, core/F159, core/F160, core/A80 | Requirements |
| core/T2260: a declared command is not an observed installation: a fixture whose manifest declares `skill install` but whose subcommand fails, is recorded by the evidence as a failed invocation, and the Definition states that a declaration alone never establishes behaviour | core/F160, core/A80 | Requirements |
| core/T2261: actual invocation of the fixture's `skill install` in a scratch project installs the Skill with exit 0 and one JSON report, a second run changes nothing, and a file the consumer modified is kept and reported | core/F158, core/F160, core/A80 | Requirements |
| core/T2262: with no run evidence supplied, behavioural conformance is UNKNOWN, never PASS; the README, AGENTS.md and lifecycle-script duties are checked from the texts and the manifest alone, and the same shape under two package names gives the same result | core/F159, core/F160, core/N37, core/A80 | Requirements |

## RED evidence

At `core/C326` all four are RED: the Definition and the reference fixture do not exist.
