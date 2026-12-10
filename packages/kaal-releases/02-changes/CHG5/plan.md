---
id: CHG5
guid: be42fd8e-e0ac-433a-b5ed-6ba2da2fc96c
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 18435501-f080-439f-8835-d05e3f9c432e
    kind: planned
    reason: GAP1 - kaal-releases cannot list its open releases; RED until the CHG5 DO
---

# PLAN CHG5 - kaal-releases lists its own open releases

## Why

Kai (12-10): "open Releases should come from kaal-releases machinery", as the info row "open releases" of Engineering's new CI shape (identify impact, info rows, prepare). Engineering prototypes the row first; this Change supplies the machinery so the prototype can later be replaced by it, and breaks no current plan (CHG3 route stays as is, no WIRE, no ruleset).

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-open-command.md) | A package's releases sit in `02-releases/`, but nothing says which are not yet delivered. | REQ5 (guid `0f65a503-e83f-4204-a51d-2c6194909879`, named by the gap): `kaal-releases open --root <checkout>` lists the releases of a package that are not yet delivered, under the SHARES contract. |

## What the DO does

Adds the `open` command: reads `<root>/02-releases/**/release.md` (REQ2 layout) and lists each release whose frontmatter does not carry `delivered:`. Answers PASS with the list in `detail` (empty list is still PASS), UNKNOWN when a release.md cannot be read or its id does not equal its folder path, ERROR on misuse. It reads files only: no Git, registry or other capability. Adds REQ5 and its permanent Case; the Skill gets one line.

## Decision for the Owner (stated, not assumed)

"Delivered" needs a source of truth. The minimum that invents nothing outside this package is an Owner-declared `delivered:` key in the release's own frontmatter, written when the delivery is confirmed (the same way a release record already carries Owner declarations). Reading the npm registry or a PACKAGES receipt would couple RELEASES to PACKAGES and HOSTS. If the Owner prefers another source, only the one rule in REQ5 changes.

## Optional, not in this PLAN

A "release standard" row (has a valid route) is the existing `kaal-releases route` plus a declaration check; it needs the per-package conf Engineering wires, so it waits for Engineering's prototype and its own Change.

## Needs (stated, not placed)

Engineering: the info row calls `open`; it picks the check name and wiring. CHANGES owns the equivalent "open changes" machinery, not touched here.

## Not here

No WIRE, ruleset, tag or publication; no change to `route`.
