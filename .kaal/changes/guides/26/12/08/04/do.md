# DO - The Cases' conformance helper works with either SHARES

The DO is on the merged PLAN [#4467](https://github.com/Kai-Hacks-AI/KAAL/pull/4467). Only the Cases' helper changes.

## What changed

`conformance()` in `11-requirements/test-cases/fixtures/command.mjs` asks `kaal-shares verify result --exit <code>` with the command's last stdout line on standard input first. A verdict from it is final, a genuine FAIL included, and `check` is not asked then. Only when it gives no verdict (an unknown command is an ERROR execution) does it ask `check <file> --exit <code>` as before. No change to the command, the rules, the Skill or the vendored tarball. CHG6 removes the fallback.

## Verified

Against the bundled SHARES (which knows only `check`): 21 pass, 0 fail, 2 todo (the Observer-report block Cases, UNKNOWN by design). TC42 went from RED to GREEN: a `verify result`-only stand-in, a `check`-only stand-in, neither (never PASS), and a genuine FAIL from `verify result` kept with `check` never asked.
