---
id: REQ18
guid: b089e1d1-d2a3-4220-8d72-aa0a158abc72
---

The `kaal-plans ready` command speaks the common command contract of SHARES and restates none of it. It prints exactly one `kaal-shares/result@1` as the last line of standard output, with `tool` `kaal-plans`, `kind` `deterministic` and `execution` `COMPLETED`; the readiness report it gave before (structure, findings, blocks, verdict) travels as `detail.report`. The outcome follows the verdict and the exit code is the one SHARES gives that outcome: `PASS` (0) for ready; `FAIL` (1) for not ready with a finding, that is a structure that is not ok or a block observed RED; `UNKNOWN` (2) for not ready only because the evidence is UNKNOWN, and for a plan with nothing to judge. Wrong usage, an unreadable Change folder and an unreadable results file are `ERROR` (3) with `execution` `ERROR` and no outcome. `help` stays plain text (REQ16) and the `--json` option goes: the result is always the one line. The package declares `@kaihacksai/kaal-shares` in `dependencies` at the version it was verified with, and holds no copy of SHARES.

**Verified by:** Cases that run the command on fixtures and read the last line, the exit code and the mapping, on misuse, and the manifest.
