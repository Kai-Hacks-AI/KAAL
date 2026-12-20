---
id: REQ16
guid: 238548a8-18d5-41c7-b049-02e49d9a89d1
---

The `kaal-plans` command answers `help`, `--help` and `-h` with plain text on standard output and exit 0, without reading any file, writing anything or printing a result. The text names the command, states its purpose and its usage, and refers to `kaal-shares help` for the exit codes instead of restating them. It is the same text however the command is invoked.

**Verified by:** a Case that runs the command with each of the three forms and checks the exit code, that standard output is non-empty, that standard error is empty and that the text names `kaal-plans` and `kaal-shares`. It reads no wording of the help beyond those two names.
