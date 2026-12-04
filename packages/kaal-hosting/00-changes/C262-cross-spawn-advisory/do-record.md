# C262 DO record

Change: hosting/C262. Implement: pin `cross-spawn` 7.1.0 (exact) in `package.json`; the one hoisted `node_modules/cross-spawn` entry of `package-lock.json` moves 7.0.6 to 7.1.0 and nothing else in the lock changes (a package-manager refresh also moved three bin entries and a nested copy, and hoisted 7.1.2 on `update`; those were not taken, so the diff is the one entry). `foreground-child ^7.0.6` resolves to the same hoisted entry. The F15 text and T174's fixture name 7.1.0. T83 in `release-record.test.mjs` is left byte for byte and skipped by name as before; `d8-fix-record.md` is history.

Cases delivered: hosting/T2031 and T2032 as `04-test/engineering-check/publisher/advisory-floor.test.mjs`, added to `test:publisher`. Both were red on `main` (observed: pin and lock at 7.0.6). Requirement hosting/F132 added.

Refactor: none. The glob advisory (via `test-exclude`, coverage tooling) stays with its owner.
