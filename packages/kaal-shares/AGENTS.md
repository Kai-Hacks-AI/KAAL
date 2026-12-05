# KAAL SHARES

Guides work on this package. SHARES holds only what KAAL capabilities genuinely share: the command contract (exit codes, one result envelope, help). It is consumer-agnostic and independent: no capability package, no OS, Git or GitHub, no runtime dependency.

- Source is TypeScript in `13-source`, built to `dist` by PACKAGES. `dist` is never edited or committed.
- The Change that defines the contract is `02-changes/CHG1`; requirements are written as they hold after the Change.
- The release readiness record is `14-operations/release-readiness.md`.
- The Agent Skill (`13-source/skills/kaal-shares`, carried into `skills/kaal-shares` by the declared build) is CHG2. Its eval definition ships in `evals/`; rehearsal runs are kept in `20-learnings/rehearsals`.
