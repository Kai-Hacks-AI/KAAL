# PLAN CHG6 - KAAL BOOTS dispatches the commands of registered capabilities

## Intent

A capability's command is available standalone (`kaal-tests help`, the authoritative help) and through BOOTS registration (`kaal tests help`), which preserves that help and may enrich it with registry context. Equivalent does not mean identical, and there is no byte-for-byte requirement. BOOTS owns registration, discovery and dispatch. Each capability owns its command definitions and help content, and BOOTS never duplicates them. Registration stays optional.

## Current and target

Today `kaal` knows only `init` and `install`, and the registry of C5 (not yet delivered) records installed packages and their Skills. Nothing relates a registered package to a command.

Target, following the CPO's product architecture: `kaal <name> <arguments>` runs the command `kaal-<name>` that a registered package declares as its `bin`, passing arguments, streams and the exit code through unchanged. `kaal list --json` reports each registered package's commands, which is discovery. The help convention and the result contract are SHARES' (mandatory `help`, exit codes, result envelope); BOOTS neither defines nor interprets them, so the authoritative help is preserved by forwarding rather than by BOOTS knowing any help text. Contextual enrichment from the registry and Exchanges (which are open to non-KAAL capabilities too) is architectural intent, not rc.0 scope: forwarding is sufficient now.

## Test Case

RED Case TC9 (REQ7) goes through the public interface: the packaged BOOTS and a fixture capability package that declares `kaal-fixture` with `help`, a command with arguments, and a failing command. It shows that the output of `kaal fixture help` contains the standalone help in full with the same exit code, that other commands give the same stdout, stderr and exit code through `kaal fixture <args>` as through `kaal-fixture <args>`; that the standalone command works before and without registration; that `kaal list --json` reports the command; and that an unregistered name fails clearly.

Further RED Case TC10 (REQ7): two registered packages that declare the same command name make `kaal <name>` refuse, run nothing, name both claimants, and `kaal list --json` reports both claims. No claimant is chosen silently.

## Blocks and gap

- [blocks/](blocks/): BLK1 registry delivered (BOOTS C5, shown by its own Case TC5), BLK2 common command contract and help convention (SHARES), BLK3 platform-specific launching (HOSTS). Each is a dumb need (id, guid, need, role) with a change-only Case beside it (TC11 to TC13) that reads the supplier Case's Observer report and is met only when that report is GREEN, succeeded and complete. A missing GUID or evidence is UNKNOWN, never GREEN. BOOTS consumes HOSTS for platform-specific dispatch and carries no OS branches.
- [gaps/](gaps/): G1 no dispatch of registered commands, targeting REQ7. Its change Case TC14 verifies the delta by itself and neither runs nor aggregates TC9 or TC10.

## Status: BLOCKED

The DO does not start until TC11, TC12 and TC13 are GREEN. UNKNOWN and RED both hold it.

## Scope and dependencies

PLAN only. Depends on the C5 registry, the SHARES command contract and HOSTS platform launching, formalized as BLK1 to BLK3 above. The registry's file format and the registration-time refusal of names that clash with BOOTS commands (`init`, `install`, `place`, `list`) are chosen in the DO. CHG6 stays outside the first BOOTS rc.0. Not here: any SHARES semantics, per-capability help content, the pull-request route, and rc.0, which stays as it is.
