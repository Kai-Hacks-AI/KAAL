---
id: REQ16
guid: 3b7a540f-496f-48b9-9f77-7fb02bee06e4
---

The command offers `kaal-changes list [<kind>] [--package <dir>] [--report <file>] [--open]` (REQ20: the package is given with `--package`, default the current folder), which, for no kind or the kind `change`, prints the listing of Changes (`changes`, and `openChanges` with `--open`) as one `kaal-shares/result@1` result whose `detail.changes` holds, per Change, `id`, `guid`, `folder`, `release`, `gaps`, `blocks`, `cases` and `delivered`. A listing is an observation and not a judgement: it carries no outcome of its own, and `delivered` is derived from the Observer report named by `--report` or by `KAAL_CHANGES_REPORT`, never declared; with no report every Change is UNKNOWN. The exit code is 0 whenever a listing was produced, including an empty one: a package with no Change, and an open list with nothing open, are successful observations and not UNKNOWN. A report that is missing or unreadable is not an error of the command: it leaves each `delivered` UNKNOWN. The exit code is 3 (ERROR) for a wrong invocation or a package that cannot be read. The command never runs Git, GitHub or a Test Case.
