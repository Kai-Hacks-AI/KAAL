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

## Input shape (defined by RELEASES)

RELEASES accepts one passed-in file and defines its shape, nothing more: `{ "changes": [ { "id": "<Change id>", "release": "<release id>", "delivered": "GREEN" | "RED" | "UNKNOWN" } ] }`. It does not produce the file, read CHANGES, or know where the facts come from.

## Needs (stated, not placed)

Engineering, as the composer (wiring capabilities together is Engineering's scope, not a capability's): produce that file from what CHANGES supplies about its own Changes (which release a Change targets, its delivery verdict), transforming where the formats differ, call `status`, and choose the check name and wiring for the info row. CHANGES: nothing beyond supplying its own output as facts an Observer can report; it is not asked to know RELEASES. Until the file is produced the real row answers UNKNOWN, never Closed; the DO's permanent Case runs on fixtures.

## Optional, not in this PLAN

A "release standard" row (has a valid route) is the existing `kaal-releases route` plus a declaration check; it waits for Engineering's prototype and its own Change.

## Not here

No WIRE, ruleset, tag or publication; no change to `route`; no per-release Cases and no declared status.
