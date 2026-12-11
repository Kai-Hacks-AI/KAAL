---
id: command
guid: dc066ab4-f48f-4d09-940c-e0193d288ad6
---

The command `kaal-changes`, shipped in the Skill: `skills/kaal-changes/scripts/kaal-changes.js` (source `13-source/skills/kaal-changes/scripts/kaal-changes.ts`), named by `bin`. `help`, `check [pkg]`, `verify self` and the object list `list [<kind>] [--package <dir>] [--report <file>] [--open]`, each a `kaal-shares/result@1` result with the SHARES exit codes. `check` is the library `check(pkg)` of [the check component](check.md), moved into the Skill's `libs/`; the command only prints what it returns. `list` prints the kinds CHANGES owns, `change` and `gap`: with no kind both, grouped as `detail.changes` and `detail.gaps`; an unknown kind is ERROR naming the valid ones; the listing is no outcome of its own: exit 0 whenever it is produced, an empty one included, and 3 for a wrong invocation or a package that cannot be read; missing or unreadable evidence leaves `delivered` UNKNOWN and is no error of the command, delivery being derived from the Observer report passed with `--report` or `KAAL_CHANGES_REPORT` (the command runs no Test Case); an element's kind is read from its `kind:` frontmatter, or from its place when absent (REQ21). SHARES is a bundled dependency from the verified local tarball, as GUARDS and GUIDES consume it, replaced by the npmjs dependency once published.

**Places:** REQ10, REQ11, REQ12, REQ13, REQ16, REQ20, REQ21
