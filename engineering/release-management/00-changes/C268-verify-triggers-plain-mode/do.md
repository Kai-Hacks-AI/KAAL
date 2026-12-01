# release/C268 DO

- `05-src/triggers/verify-triggers.mjs`: plain mode in two cases, never reading ratchet history: (1) neither the base nor the default branch holds a baseline file; (2) the accepted baseline is the empty list and the head holds no baseline file. Any use of `pull_request_target` then FAILs, none PASSes. `read()` tells absent (path not in the tree) from unreadable (there and unreadable: `null`); `listOf(null)` is unreadable, so a failed read is never taken for absence and stays UNKNOWN. A non-empty accepted baseline cannot be dropped (UNKNOWN as today).
- T2014 and T2015 renamed `.red.mjs` to `.test.mjs` (red on main, green here).
- T2016 added after the CPO hold on #3564: real git repositories prove that absent (read from a tree that was read) differs from unreadable (blob missing: UNKNOWN; tree missing: read throws, the command answers exit 2); red against the first `read()`. `read()` no longer uses `cat-file -e`.
- Cases changed, as named by the PLAN: T1421 (C131) and T1430 (C132). Nothing else.
- No baseline, history, record, workflow, ruleset or flag change; the CTL20 files are as on main.
