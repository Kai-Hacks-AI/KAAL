---
id: command
guid: dc066ab4-f48f-4d09-940c-e0193d288ad6
---

The command `kaal-changes`, shipped in the Skill: `skills/kaal-changes/scripts/kaal-changes.js` (source `13-source/skills/kaal-changes/scripts/kaal-changes.ts`), named by `bin`. `help` and `check [pkg]` and `verify self`, each a `kaal-shares/result@1` result with the SHARES exit codes. `check` is the library `check(pkg)` of [the check component](check.md), moved into the Skill's `libs/`; the command only prints what it returns. SHARES is a bundled dependency from the verified local tarball, as GUARDS and GUIDES consume it, replaced by the npmjs dependency once published.

**Places:** REQ10, REQ11, REQ12, REQ13
