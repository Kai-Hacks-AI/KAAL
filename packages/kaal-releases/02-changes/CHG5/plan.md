---
id: CHG5
guid: be42fd8e-e0ac-433a-b5ed-6ba2da2fc96c
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 18435501-f080-439f-8835-d05e3f9c432e
    kind: planned
    reason: GAP1 - kaal-releases cannot derive the status of its releases; RED until the CHG5 DO
---

# PLAN CHG5 - kaal-releases derives the status of its releases

## Why

Kai (12-10): the open releases of a package must come from kaal-releases machinery, as the info row "open releases" of Engineering's new CI shape; Engineering prototypes the row first. Owner/CPO decision on #4619: delivery status is derived by two generic Tests applied to every release, not by bespoke Cases per release and never by a declared status. This Change breaks no current plan (CHG3 route stays as is; no WIRE, no ruleset).

## The two Tests

- **Started**: at least one Change targets the release. No Change = **Not started**.
- **Delivered**: every Change that targets the release is delivered. Evaluated only once Started is GREEN.

Started and not all delivered = **Open**. All delivered = **Closed**. Missing or inconclusive evidence stays UNKNOWN, never Not started and never Closed. CHANGES owns the verdict of each individual Change; RELEASES only aggregates. Publication and Confirm are separate: Closed says nothing about a registry.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-status-command.md) | A package's releases sit in `02-releases/`, but nothing says whether one is not started, open or closed. | REQ5 (guid `0f65a503-e83f-4204-a51d-2c6194909879`, named by the gap): `kaal-releases status --root <checkout> --changes <file>` gives every release its status by the two Tests, under the SHARES contract. |

## What the DO does

Adds the `status` command. It reads every `<root>/02-releases/**/release.md` (REQ2 layout) and the Change facts the consumer passes in with `--changes`: for each Change, the release it targets and its delivery verdict (GREEN delivered, RED not delivered, UNKNOWN). It imports no other capability, and a report that does not fit is the consumer's transform. Per release it answers `not-started`, `open`, `closed` or `unknown` in `detail`, with the Changes that decided it. PASS when every release has a status (an `open` release is not a failure; the row reads `detail`), UNKNOWN when the input is missing or unreadable, a release.md cannot be read, or its id differs from its folder path, ERROR on misuse. Files only: no Git, registry or other capability. Adds REQ5 and its permanent Case; the Skill gets one line.

## Pointer and input (Kai, 12-10: the general dependency concept)

A Change points at its release through an opaque `release:` pointer in its `change.md`. CHANGES owns that format and does not know what the pointer means; a consumer may point at another release capability's records. RELEASES is a richer way to manage the pointed-at release, not a dependency of CHANGES, and RELEASES never reads CHANGES. Only the consumer composes the two, so the dependency problem sits with the consumer, who may swap either side.

What RELEASES accepts is therefore one passed-in file of the facts it needs from that composition, nothing more: `{ "changes": [ { "id": "<Change id>", "release": "<pointer value>", "delivered": "GREEN" | "RED" | "UNKNOWN" } ] }`. The command resolves a pointer value to one of its own releases by the release `id` (REQ2); the `release` field is read as the value of CHANGES' pointer, not a format RELEASES defines for Changes. A pointer that resolves to none of its releases is ignored (it belongs to another release capability); it never makes a release Closed. The DO checks the shape against CHANGES' own `release:` pointer format once that exists on main, and adapts only the reading, never CHANGES.

## Needs (stated, not placed)

Engineering, as the composer (wiring capabilities together is Engineering's scope, not a capability's): produce that file from CHANGES' output (the `release:` pointer and each Change's delivery verdict), transforming where the formats differ, call `status`, and choose the check name and wiring for the info row. CHANGES: define the opaque `release:` pointer in `change.md` and its delivery verdict as facts an Observer can report; it is not asked to know RELEASES. Until those exist the real row answers UNKNOWN, never Closed; the DO's permanent Case runs on fixtures.

## Optional, not in this PLAN

A "release standard" row (has a valid route) is the existing `kaal-releases route` plus a declaration check; it waits for Engineering's prototype and its own Change.

## Not here

No WIRE, ruleset, tag or publication; no change to `route`; no per-release Cases and no declared status.
