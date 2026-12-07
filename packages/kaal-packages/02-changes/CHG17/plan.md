# PLAN - CHG17, a package declares itself a KAAL package, and PACKAGES lists the declared ones

## Intent

Engineering CI must verify every KAAL package without a workflow edit each time a package is added, and a folder of packages may hold packages that are not KAAL's. Kai decided (12-07) that a package registers itself through a declaration in its own manifest and that PACKAGES defines it. Today nothing declares it and nothing lists them.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-declare-and-list.md) | No declaration, no listing. | The manifest key `kaal`, a plain object, declares a KAAL package. `kaal-packages list <dir>` reports, as a conforming result, the declared packages among the folders directly under `<dir>`; folders without the declaration are not listed. |

The change Case [TC34](gaps/GAP1-declare-and-list.case.test.mjs) tests the delta through the installed command with a small folder of declared and undeclared packages. It is executable and RED until the DO. REQ16 is new and has no Case of its own yet: the DO promotes a target Case for it.

## Scope

PLAN only. The declaration is deliberately minimal and open (an object, so later keys can extend it without a new declaration). Pick, Pack, Ship and Confirm do not change what they judge and must tolerate the key. The result lists each declared package by name, version and folder, in a stable order, in `detail`. A malformed declaration (the key present but not an object) is a finding (FAIL), a folder whose manifest cannot be read is UNKNOWN, and a folder with no manifest is not a package and is skipped. The command only reads. It is independent of CHG15 and CHG16, but all three add to the same dispatcher, so their DOs go in sequence. No publication, WIRE, permission or ruleset change.
