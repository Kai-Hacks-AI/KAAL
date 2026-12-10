---
id: CHG4
guid: c353d8a7-6d10-49a1-a3d7-22f9cada661a
---

# PLAN - HOSTS runs a command line the same on every OS

## Why

HOSTS exclusively abstracts OS-specific behaviour, Git and GitHub, and functional capabilities do not integrate with that machinery themselves (CPO). GUARDS needs to run a command line, possibly a pipeline, in a folder, and to learn whether it started, its exit code and its output, the same on every OS, without spawning anything or checking a platform itself. That is GUARDS' block BLK3 in its CHG1 (#3994). HOSTS owns the interface, so this PLAN names it, and its supplier Case is TC14 (guid `fbc93e52-044b-4d63-9c25-57b287b6236b`). Clean refactor: nothing is copied from the legacy kaal-hosting process facility.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-hosts-runs-no-command.md) | HOSTS runs no command line. | REQ7: `runCommand` and `kaal-hosts run --cwd <folder> -- <command line>`. |

## The interface

- **Library:** `runCommand({ commandLine, cwd })` returns the report. The name follows GUARDS' proposal.
- **Command:** `kaal-hosts run --cwd <folder> -- <command line>` prints the report as the `detail` of a SHARES result, following the SHARES contract and restating none of it.
- **Grammar:** words, quotes and `|` between stages. HOSTS parses it and starts each stage itself, connected by pipes, with no shell. `&&`, `;`, `$` and redirections are plain text. This is what makes it the same on every OS.
- **Report:** per stage its command and its exit code or signal; for the line the stdout of the last stage, the stderr of every stage and, when a stage fails, the first failing stage. A pipeline fails when any stage fails.
- **Not started:** a command that cannot start (not found, not executable) is reported with a reason and no exit code, so it can never be read as a result. When a later stage of a pipeline cannot start, the stages that did start keep their facts (command, exit code or signal, stderr) and the report names the stage that did not, with its reason. The line is `started: false` only when no stage started.
- **Observed fact versus invalid invocation:** a child's non-zero exit and a valid command that cannot start are observed facts, and the result is a completed run carrying the report. An invalid invocation (a command line HOSTS cannot parse, an empty command line, a missing `--cwd`, a folder that does not exist or is not a folder) has no report: the library rejects with `InvalidInvocation` and the command ends as a HOSTS execution error. Which result that is, is the SHARES contract's to say, not restated here.
- **Library and command agree:** `runCommand` returns the report the command carries as `detail`.

## Scope kept small

- No shell, no environment manipulation, no timeouts, no streaming, no stdin from the caller, no background processes. Each can be a later Change when a consumer states a need.
- HOSTS reads no platform name and makes no platform decision in the Case. OS differences (executable lookup, signals, line endings) stay inside HOSTS.
- Command semantics come from SHARES, and this plan restates none of its vocabulary or exit mapping.

## Verification

REQ Case TC14 uses the public command and the public library `runCommand`, with fixture scripts run by the node that runs the Case, and decides nothing by platform. It covers a started command with its code and output, a non-zero exit, a failing stage in a pipeline whose last stage succeeds, data passing between stages, shell syntax kept as plain text, a missing command, invalid invocations (a missing folder, a file as folder, an unclosed quote, an empty stage) rejected by the library and ended as execution errors by the command, a pipeline whose second stage cannot start with the first stage's facts kept, a child exit and a command that cannot start told apart from an invalid invocation, and the library returning the same report as the command. The change Case TC15 sits beside the gap and tests the delta. Both are RED today. No file stores a status.

That the Case behaves the same on Linux, Windows and macOS is shown by running the same Case on all three. How CI runs it, and where, is Engineering's choice (need N1 of CHG2). One run on one OS is not the proof.

## Block on SHARES

[BLK1](blocks/BLK1-shares-command-contract.md) is the same need as CHG3's, read the same way: only through the Observer report of the SHARES contract Cases (TC301 `d1bc0005-e98c-4c74-9c0c-e89f28c4cc50`, TC302 `2380de1b-e90c-4dbf-bbf2-f761082c26be`, TC308 `1ee08847-558a-4328-ad90-83e79bc1dc1e`), with a complete report and a successful execution of every Case required, and absent or UNKNOWN evidence giving UNKNOWN. The Change is BLOCKED as a whole until the SHARES contract is on main. No partial DO.

## For GUARDS

GUARDS' block BLK3 is met by TC14, read through its Observer report, once this Change is delivered. Until then it stays UNKNOWN. GUARDS names TC14's guid in its block Case.

## Out of scope

Any GitHub or Git operation, the App and its WIRE, and the rest of the process facility of the legacy package. Ids follow Core's assignment at DO.

## Withdrawn by CHG12

HOSTS is a library and has no command layer (BLK1 (the SHARES command contract) are withdrawn with it, with their Cases). The requirement they served, REQ6, now says HOSTS depends on no KAAL package.
