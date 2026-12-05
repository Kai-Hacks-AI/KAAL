# PLAN CHG6 - KAAL BOOTS dispatches the commands of registered capabilities

## Intent

A capability's command works the same standalone (`kaal-tests help`) and through BOOTS registration (`kaal tests help`). BOOTS owns registration, discovery and dispatch. Each capability owns its command definitions and help content, and BOOTS never duplicates them. Registration stays optional.

## Current and target

Today `kaal` knows only `init` and `install`, and the registry of C5 (not yet delivered) records installed packages and their Skills. Nothing relates a registered package to a command.

Target, following the CPO's product architecture: `kaal <name> <arguments>` runs the command `kaal-<name>` that a registered package declares as its `bin`, passing arguments, streams and the exit code through unchanged. `kaal list --json` reports each registered package's commands, which is discovery. The help convention and the result contract are SHARES' (mandatory `help`, exit codes, result envelope); BOOTS neither defines nor interprets them, so equivalence is guaranteed by passthrough rather than by BOOTS knowing any help text.

## Test Case

RED Case TC9 (REQ7) goes through the public interface: the packaged BOOTS and a fixture capability package that declares `kaal-fixture` with `help`, a command with arguments, and a failing command. It shows, for each, that `kaal fixture <args>` gives the same stdout, stderr and exit code as `kaal-fixture <args>`; that the standalone command works before and without registration; that `kaal list --json` reports the command; and that an unregistered name fails clearly.

## Scope and dependencies

PLAN only. Depends on C5 (the registry that records installed packages) and on the SHARES command contract for what a capability's `help` must provide; both are needs, and the DO does not start until they are met. The registry's file format and the registration-time refusal of names that clash with BOOTS commands (`init`, `install`, `place`, `list`) are chosen in the DO. Not here: any SHARES semantics, per-capability help content, the pull-request route, and rc.0, which stays as it is.
