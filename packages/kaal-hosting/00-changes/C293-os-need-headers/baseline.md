# C293 baseline

Read from `main` on 1 December.

- `engineering/placement/os-need.json` (`kaal-engineering/os-need@1`) holds 50 entries, one per Hosting test file under `packages/kaal-hosting/04-test`; 50 files exist, none is absent. Every entry has platforms `linux, macos, windows` and confidence `estimated`; the classifications are `in-memory`, `host-boundary`, `text-scan` and `fresh-install`.
- engineering/T1923 requires the record and the Hosting test files to be exactly equal, so a Hosting test file added without an entry (hosting/C285's `app-pulls.test.mjs` pair) turns it red on the DO, and the entry added first turns it red on `main`: no order of two PRs is green.
- The header grammar is fixed by #3619: `// os-need: platforms=<list>; classification=<text>; confidence=<estimated|observed>`, one per file, in column 0, first line, outside a block comment; platforms comma-separated from linux, macos and windows with no duplicates; classification free text without a semicolon.
