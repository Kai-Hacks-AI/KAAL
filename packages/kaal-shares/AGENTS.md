# KAAL SHARES

Guides work on this package. SHARES holds only what KAAL capabilities genuinely share: the command contract (exit codes, one result envelope, help). It is consumer-agnostic and independent: no capability package, no OS, Git or GitHub, no runtime dependency.

- Source is TypeScript in `13-source/skills/kaal-shares` (`libs/` the library, `scripts/` the command and its self-check Cases), compiled beside it by PACKAGES. There is no `dist/` in the package; `dist` is only where Pick prepares the pack and is never edited or committed.
- SHARES does no file handling: `kaal-shares verify result` reads one result from standard input, `kaal-shares verify self` runs the shipped self-check Cases with Node's test runner (CHG4).
- The Change that defines the contract is `02-changes/CHG1`; requirements are written as they hold after the Change.
- The release readiness record is `14-operations/release-readiness.md`.
- The Agent Skill (`13-source/skills/kaal-shares`, carried into `skills/kaal-shares` by the declared build) is CHG2. Its agentskills.io evals ship in `evals/` and the external eval definition in `references/external-eval.json` (LASER, CHG4); rehearsal runs are kept in `20-learnings/rehearsals`.
