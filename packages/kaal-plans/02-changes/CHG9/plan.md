---
id: PLN9
guid: 058f49a9-15f2-4dfb-b1ed-f22a461ab76f
---

# PLAN CHG9 - the PLANS command answers help

## Intent

BASS climbs Bare, Agents, Skill, Script (GUIDES REQ10). The script step gives an agent a command that can say what it does. `kaal-plans` prints a usage line only when it is misused, so an agent that runs `kaal-plans help`, `--help` or `-h` gets a usage error and exit 2, and the common KAAL contract (SHARES REQ7: every command answers help with plain text on stdout and exit 0) is not met. The command answers help. PLANS references SHARES for the exit codes and the result shape and restates neither.

CHG9 (`change.md`) and PLN9 (`plan.md`) are two distinct artifacts with different semantics; PLANS reads no Change.

## Gap

GAP1: `kaal-plans help`, `--help` and `-h` are wrong usage and exit 2 instead of printing help and exiting 0. Target REQ16, target Case TC37, change Case TC38.

## Scope

PLAN only. The DO makes the command answer `help`, `--help` and `-h` with plain text on stdout, exit 0, no side effects. The help names the command, its purpose, its usage and refers to `kaal-shares help` for the exit codes. Nothing else: not the exit codes of misuse (SHARES alignment waits), not a second command, not the Skill's text, not a dependency on SHARES.

## Because

An agent in the `script` arm discovers the command through its help. Without it the arm gives a command that can only be learned from the Skill text.
