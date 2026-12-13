---
id: CHG60
guid: 5d2e8a47-1f3c-4b69-9a05-7c4e2d8b6f13
---

# PLAN - Engineering: the collector name rule is delivered switched off, and activation is its own WIRE

## Why

Kai (12-13): CHG55 improves what a pull request shows; CHG56 tightens governance. Today the two ride in one script, so the route summary cannot reach pull request users without also refusing every `kaal/*` branch that is not exactly `kaal/<capability>/<name>`, and 61 old collectors still exist. Kai's three conditions: the name rule is explicitly disabled initially; disabling it changes no other routing behaviour; activation is a separate governed WIRE after the collector cleanup, with its own go. Engineering owns the configuration design.

## From

`route-line.sh` (source `engineering/13-source/github/scripts/`) applies the CHG56 name rule unconditionally, before it asks RELEASES. A WIRE is a byte-identical copy of what is on main, so a WIRE of the script would activate the rule.

## To

The rule is **off** unless the main checkout (the trusted tree the row already passes as its first argument, never the pull request head) holds `.github/.kaal/config/collector-names.conf` with the line `collector-names = exact`.

- No file, a file without the key, or `collector-names = off`: off. A `kaal/*` branch is judged by RELEASES alone, as before CHG56.
- `collector-names = exact`: the CHG56 rule, with the same refusal line and the same six bad names.
- Any other value, an empty value or a file that cannot be read: `route: ERROR (collector-names: <value> is neither exact nor off) → skill kaal-releases` (for an unreadable file, `collector-names: the switch file cannot be read`), exit 1. An unreadable switch never silently becomes on or off.
- The switch decides the name rule only. Every other path of the script (the route table, the hints, SYNC, the proven no-op SKIPPED, `--stated`, the `result` output) is byte-identical with the switch off and on.

The activation source ships with the DO: `engineering/13-source/github/config/collector-names.conf` (one line, `collector-names = exact`). Nothing activates until a WIRE copies it to `.github/.kaal/config/collector-names.conf`. That WIRE is the activation: one file, byte-identical to its source, its own go from Kai, after the old collectors are resolved. Deactivation is the same file edited by a WIRE.

## Because

It separates delivery from activation without a hand-built variant of the script: the whole of `route-line.sh` on main (CHG55 and CHG56 together) can be wired once, and the usability gain reaches pull request users while the governance gain waits for its own decision. The switch sits under `.github`, where every change already needs a `wire/*` branch and an explicit go, so activation cannot happen as a quiet edit. The rule remains a prototype: when RELEASES owns exact segment matching (CHG54 BLK3) the rule and the switch are removed together by a later Change.

## Test Cases

[TC675](gaps/GAP1-default-is-off.case.test.ts) verifies [GAP1](gaps/GAP1-default-is-off.md): each of the six bad names reaches RELEASES (and passes under the permissive conf) with no switch file, an empty file, a file without the key and `collector-names = off`; a bad target of a pull request and of a SYNC reaches RELEASES too. RED today (28 tests).

[TC676](gaps/GAP2-switch-changes-nothing-else.case.test.ts) verifies [GAP2](gaps/GAP2-switch-changes-nothing-else.md): for seven deliveries the rule does not refuse, the output, the exit status and the `result` output are byte-identical with no switch file, `off` and `exact`. GREEN today and must stay GREEN.

[TC677](gaps/GAP3-switch-turns-the-rule-on.case.test.ts) verifies [GAP3](gaps/GAP3-switch-turns-the-rule-on.md): with `collector-names = exact` the six names are refused with the CHG56 line as a promotion source, as a pull request target and as a SYNC target; the switch is read from the main checkout, not from a changed path that happens to be named like it. 7 tests GREEN today (CHG56's rule), 1 RED (the changed-path test).

[TC678](gaps/GAP4-unknown-value-is-an-error.case.test.ts) verifies [GAP4](gaps/GAP4-unknown-value-is-an-error.md): `banana`, an empty value and `Exact` are an ERROR that names the value, for a bad and for a good name alike; a directory where the file should be is an ERROR. RED today (4 tests).

Amended in this PLAN, not in the DO: the fixtures of CHG56's TC659 (GAP1) and TC661 (GAP3) write the switch file with `collector-names = exact`, because those Cases verify the rule and must run with it on. Their assertions are unchanged: TC659 and TC661 stay 12/12 GREEN today and after the DO. TC660 does not touch the rule and needs no change.

All run the real `route-line.sh` and the real RELEASES command with a permissive conf (`kaal/**`), so only the name rule can refuse. Counts today: 33 RED, 14 GREEN.

## Order

The collector `kaal/engineering/name-rule-switch` is cut from main. The DO changes `route-line.sh` and adds the activation source, nothing else. After the ACT and the promotion, one WIRE copies the whole `route-line.sh` (with the switch off, since no switch file is installed), with Kai's go on its exact PR. Activation is a second, separate WIRE.

## Needs (stated)

- The old collectors are resolved or migrated before the activation WIRE (the harvest review is the first step of that work); this Change does not wait for it.
- The row passes `--no-change` only after its own Change and WIRE (CHG56 stated need); until then the flag is never passed.
- If the activation conf is ever needed outside `.github`, that is a new design; this PLAN fixes the place.

## Out of scope

Any WIRE, ruleset or variable; the activation itself; the capability part of the name; removal of the rule when RELEASES answers BLK3; any change to the route summary (CHG55) or to the verdict semantics.
