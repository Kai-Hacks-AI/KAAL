# DO - GUIDES follows the shared command contract

TC7 (REQ3), TC8 to TC10 are GREEN. TC11 (BLK1) is GREEN with the supplied Observer reports and UNKNOWN without them.

## What changed

`kaal-guides verify` ends with one `kaal-shares/result@1` line: a conforming Skill completes with PASS, a non-conforming one with FAIL; misuse, a missing directory and an unavailable validator are ERROR executions. The result, the exit code and the help text come from the bundled SHARES library (`createResult`, `exitCodeOf`, `helpText`), so GUIDES defines no exit code, result shape or help convention. `help`, `--help` and `-h` print on standard output and exit 0. README, AGENTS.md and the Skill point to SHARES. SHARES is bundled from the verified vendored tarball, the way TESTS does it, until the npmjs dependency exists.

## Verified

- On Node 24, with the validator installed: TC7 (three tests) and TC8 to TC10 GREEN. Conformance is judged by the bundled `kaal-shares check --exit`, with no mapping of GUIDES' own.
- Without the validator on PATH: the real-Skill test reads UNKNOWN, the error-path and help tests stay decisive.
- A packed tarball installed offline in a fresh consumer verified a Skill, printed the PASS line and exited 0; `help` works.
- TC11 read real Observer reports for the two SHARES Cases (both GREEN). A RED with the other report missing fails, no report is UNKNOWN.

## Notes

Two amendments came from the DO: the real Observer report shape (#4232, with FAIL precedence over missing evidence) and the validator as an external prerequisite (#4241). `references/evaluating-skills.md` is C2's. A Skill copied out of the package does not carry the bundled SHARES; that belongs to the LASER placement work.
