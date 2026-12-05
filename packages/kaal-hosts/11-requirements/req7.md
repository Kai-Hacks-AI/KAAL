---
id: REQ7
guid: c97f146b-39aa-419f-ab41-3f98931a0ec8
serves: [hosts/I2]
---

# REQ7 - HOSTS runs a command line the same on every OS

HOSTS runs a command line in a given folder and reports whether it started and what happened, with one meaning on Linux, Windows and macOS. The library offers `runCommand` and the public command is `kaal-hosts run --cwd <folder> -- <command line>`. The command line is parsed by HOSTS, not by a shell, so no shell syntax and no platform difference reaches it: words, quotes and the pipe `|` between stages are the whole grammar, and `&&`, `;`, `$` and redirections are plain text.

The report holds, for each stage, its command and its exit code or signal, and for the whole line the stdout and stderr of its last stage and the stderr of every stage. A pipeline fails when any stage fails, even if the last stage succeeds, and the report names the first failing stage. A command that could not start (not found, not executable, no such folder) is reported as not started with a reason and carries no exit code, so it can never be mistaken for a result. HOSTS reads no platform name to do this, and a caller checks no platform either.
