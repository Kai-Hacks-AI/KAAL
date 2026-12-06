# PLAN CHG7 - KAAL BOOTS provides basic help in rc.0

## Intent

Every KAAL capability provides `help`. The Owner decided that BOOTS meets this in 0.0.1-rc.0 with a basic `kaal help`, instead of a release exception.

## Current and target

Today `kaal` prints a usage error for anything but `init` and `install`, and has no help command. Target: `kaal help`, `kaal --help`, `kaal -h` and `kaal` with no arguments print a basic help to standard output and exit 0, naming `init` and `install` with their usage. An unknown command prints a short error pointing to `kaal help` and exits non-zero. The help is BOOTS' own and does not depend on any registered package.

## Test Case

RED Case TC15 (REQ8) goes through the packaged BOOTS only: each of the four help invocations exits 0, prints the same help, and shows the usage of both commands, and an unknown command writes nothing to standard output, points to `kaal help` on standard error and exits non-zero.

## Scope

PLAN only: REQ8 and TC15, RED because `kaal help` does not exist. The DO makes it GREEN with a small change in `13-source/kaal.ts` and the help text in the Skill and README. Not here: SHARES help conventions and result envelope (later alignment, with SHARES), contextual help through the registry (CHG6), and any other command. The rc.0 scope grows by this one command only.
