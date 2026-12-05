---
id: REQ7
guid: c97f146b-39aa-419f-ab41-3f98931a0ec8
serves: [hosts/I2]
---

# REQ7 - HOSTS runs a command line the same on every OS

HOSTS runs a command line in a given folder and reports whether it started and what happened, with one meaning on Linux, Windows and macOS. The library offers `runCommand` and the public command is `kaal-hosts run --cwd <folder> -- <command line>`. The command line is parsed by HOSTS, not by a shell, so no shell syntax and no platform difference reaches it: words, quotes and the pipe `|` between stages are the whole grammar, and `&&`, `;`, `$` and redirections are plain text.

The report holds, for each stage that started, its command and its exit code or signal, and for the whole line the stdout and stderr of its last stage and the stderr of every stage. A pipeline fails when any stage fails, even if the last stage succeeds, and the report names the first failing stage. A command that could not start (not found, not executable) is reported as not started with a reason and carries no exit code, so it can never be mistaken for a result. When a later stage cannot start, the report keeps the facts of the stages that did start and names the stage that did not, with its reason; the line is not started only when no stage started. HOSTS reads no platform name to do this, and a caller checks no platform either.

A child that exits non-zero, or a valid command that cannot start, is an observed fact HOSTS reports: HOSTS itself ran correctly, and the result is a completed run whose `detail` is the report. An invalid invocation of HOSTS is not a fact about any line and has no report. It is a command line HOSTS cannot parse (an unclosed quote, an empty stage), an empty command line, a missing `--cwd`, and a folder that does not exist or is not a folder. The library rejects it with an `InvalidInvocation` error, and the public command ends as a HOSTS execution error in the SHARES sense, never as a completed run. The library `runCommand` returns the same report as the public command carries in its result `detail`.
