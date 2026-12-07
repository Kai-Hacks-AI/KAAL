# PLAN - CHG15, PACKAGES commands follow the common command contract for help and misuse

## Intent

The SHARES conformance eval (RH2, #4086) found that `kaal-packages help`, `pick` or `pack` without arguments and an unknown command all exit 2 with a plain Usage line on stderr and no result: `help` is reported as UNKNOWN, and a wrong invocation is indistinguishable from a command that ran and could not tell. Ship and Confirm already report through the SHARES result; Pick, Pack and the dispatcher do not. Reproduced on main: `help`, `--help`, `pick`, `pack` and `bogus` all exit 2 with empty stdout.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-help-and-misuse.md) | Help is a usage error (exit 2, stderr). A wrong invocation exits 2 with no result. | `help`, `--help` and `-h` for the command and for each of Pick, Pack, Ship and Confirm answer as the SHARES help contract says. A wrong invocation produces a conforming SHARES result with execution ERROR and the exit code the library gives it, with the usage in its diagnostics. |

The change Case [TC32](gaps/GAP1-help-and-misuse.case.test.mjs) tests the delta through the public interface of the installed command. It asks the SHARES library for what conforms and restates none of it. It is executable and RED until the DO. REQ14 is new and has no Case of its own yet: the change Case dies with the Change, and the DO promotes a target Case for REQ14.

## Scope

PLAN only. Not in this Change, and left to a decision by the CPO: Pick and Pack print their own report as bare JSON on stdout, and many Cases and consumers read that shape. Wrapping those reports in the SHARES result changes what they read, so it is a separate Change with its own PLAN once decided. Nothing about what Pick, Pack, Ship or Confirm judge changes. No publication, WIRE, permission or ruleset change.
