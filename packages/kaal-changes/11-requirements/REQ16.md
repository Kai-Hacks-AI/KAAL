---
id: REQ16
guid: 3b7a540f-496f-48b9-9f77-7fb02bee06e4
---

The command offers `kaal-changes list [package] [--report <file>] [--open]`, which prints the listing of Changes (`changes`, and `openChanges` with `--open`) as one `kaal-shares/result@1` result whose `detail.changes` holds, per Change, `id`, `guid`, `folder`, `release`, `gaps`, `blocks`, `cases` and `delivered`. A listing is an observation and not a judgement: it carries no outcome of its own, and `delivered` is derived from the Observer report named by `--report` or by `KAAL_CHANGES_REPORT`, never declared; with no report every Change is UNKNOWN. The exit code is 0 when a listing was produced, 2 (UNKNOWN) when no Change is found in the package, and 3 (ERROR) for a wrong invocation or an unreadable package. The command never runs Git, GitHub or a Test Case.
