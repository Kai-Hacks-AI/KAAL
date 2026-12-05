# PLAN - kaal-guards rc.0: run what folders declare

## Intent

A consumer can run every guard its folders declare with one command, and see exactly what ran and what could not be run. This is step one of GUARDS. Wiring the command into CI or a Git hook is a separate WIRE and is not part of this Change.

## Current and target

Current: the CI Case runner knows only the old `00-changes` layout, so the new packages get no CI evidence. The legacy `kaal-guard` reads `.kaal/config/guard/<name>.md`, stays in service and is not touched.

Target: a new package `packages/kaal-guards` (`@kaihacksai/kaal-guards`, `0.0.1-rc.0`, new package layout, shipping through PACKAGES, no dependency on another KAAL package). Its public command is:

```sh
kaal-guards run [<folder>]
```

- It walks the folder tree for `guards.json` files. Each declares guards by name, and each guard declares a command, which may be a pipeline such as `pick | kaal init | kaal-tests observe | judge`. The declaration lives next to what it guards, for example `engineering/.kaal/guards.json`.
- It runs each declared guard from the folder that declares it and prints one versioned report (`kaal-guards/run@1`): per guard where it was declared, the command, whether it ran, its exit code and its output as found.
- It wires and judges nothing. Exit codes and reports from the commands pass through unchanged. The command's own exit is non-zero when any declared guard exited non-zero or could not be run.
- Missing evidence is UNKNOWN, never a pass: a command that cannot start, a `guards.json` that cannot be read or is invalid, and a folder with no declaration at all each report UNKNOWN with the reason, and make the exit non-zero.

## Test Case

Cases verify through the public command only, on fixture workspaces. Each observes one outcome and stays independent of the legacy Guard and of other KAAL packages:

1. Two nested folders declare guards; both run from their own folder and the report names each declaration.
2. A passing and a failing guard: the failing exit code and output are passed through unchanged and the run exits non-zero.
3. A pipeline declaration runs as one guard.
4. Unreadable or invalid `guards.json`, a missing command, and a tree with no declaration each give UNKNOWN with a reason, never a pass.
5. The report is deterministic across two runs on the same tree.

## Name in GitHub

When step two wires the command into CI, it appears in GitHub as one check named `KAAL guards`. This Change only records the name; creating the check is the WIRE.

## Scope

PLAN only. Out of scope: wiring into CI, a Git hook or a ruleset (a WIRE needing Kai's go), activation, the judging of any result (CONTROLS), observing tests (TESTS), publication to npmjs, migration of the legacy Guard. The exact `guards.json` field names are a DO decision inside the behavior above.
