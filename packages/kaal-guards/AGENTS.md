# KAAL GUARDS

Guides work on this package. GUARDS keeps a register of protection points and traces a check back to them. It reports facts and never judges, classifies or executes a check, and it is never a mandatory step for another capability.

- Source is TypeScript in `13-source`, built to `dist` by PACKAGES. `dist` is never edited or committed.
- Dependencies: only SHARES (the common command contract, bundled from the verified local tarball until npmjs) and HOSTS, which is not yet needed. No dependency on CONTROLS, DETECTS or TESTS.
- The Change that defines the register is `02-changes/CHG1`; requirements are written as they hold after the Change.
- The release readiness record is `14-operations/release-readiness.md`.
