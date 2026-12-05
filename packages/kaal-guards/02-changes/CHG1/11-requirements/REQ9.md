---
id: REQ9
guid: 61c63be1-93df-4c99-bfea-ba9789b67114
---

`kaal-guards help` (also `-h`, `--help`, and the command without arguments) prints plain-text help, mandatory and standalone: it needs no `guards.json`, no configuration and no other KAAL package present, and it works from an empty folder. The help names `protect <subject>`, the `guards.json` declaration (subject, name, command and kind of a safeguard), the `kaal-shares/result@1` result with its exit codes, and the fact that GUARDS captures results without interpreting them. It exits with the SHARES exit code for PASS.

**Verified by:** the command run from an empty folder with no declaration, with `help`, `-h`, `--help` and no arguments, prints the named items and exits with the SHARES PASS code.
