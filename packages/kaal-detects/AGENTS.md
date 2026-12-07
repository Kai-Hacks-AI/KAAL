# KAAL DETECTS

Guides work on this package. DETECTS owns the concept of a Defect: the record format, `BUG<n>` ids, the known-red list, declared elements and what hotfix work is. It executes nothing and judges nothing. Defect instances and the specifics of any ruleset belong to the consumer.

- Read [the DETECTS Skill](skills/kaal-detects/SKILL.md) to record a Defect or carry hotfix work.
- Source is TypeScript in `13-source`, built to `dist` by the consumer's build. `dist` is never edited or committed.
- The Change that defines the package is `02-changes/CHG1`; requirements are written as they hold after the Change.
- The only dependency is SHARES (bundled from `vendor/` until SHARES is on npmjs, see `kaal-packages/14-operations/shares-dependency.md`). No dependency on TESTS, CONTROLS or GUARDS.
- Needs for other owners are stated as needs, never as edits in their folders.
