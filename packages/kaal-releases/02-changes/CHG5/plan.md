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
| [GAP1](gaps/GAP1-no-open-command.md) | A package's releases sit in `02-releases/`, but nothing says which are not yet delivered. | REQ5 (guid `0f65a503-e83f-4204-a51d-2c6194909879`, named by the gap): `kaal-releases open --root <checkout> --report <file>` lists the releases of a package that are not yet delivered (delivered = every verifying Case GREEN in the passed Observer report), under the SHARES contract. |

## What the DO does

Adds the `open` command: `kaal-releases open --root <checkout> --report <observer-report.json>`. It reads every `<root>/02-releases/**/release.md` (REQ2 layout) and the Test Cases next to it whose frontmatter `verifies` names the release guid. The consumer runs the observation and passes the report in (`kaal-tests/observer@1`, `cases` by Case guid; the command imports no other capability, a report that does not fit is the consumer's transform, as in the observe pattern). A release is delivered when it has at least one verifying Case and every one is GREEN in the report; any other state is open. Answers PASS with the open releases in `detail` (an empty list is still PASS), UNKNOWN when the report is missing or unreadable, a release.md cannot be read, or its id differs from its folder path (never a silent "delivered"), ERROR on misuse. Files only: no Git, registry or other capability. Adds REQ5 and its permanent Case; the Skill gets one line.

## Decision (Kai, 12-10)

Delivery status is derived, not declared: release <-verifies- Test Cases, and if all are green the release is delivered (the same evidence-decides rule as for an open Defect). There is no `delivered:` key. A release with no verifying Case counts as open, since nothing evidences delivery; the Owner can say otherwise.

## Optional, not in this PLAN

A "release standard" row (has a valid route) is the existing `kaal-releases route` plus a declaration check; it needs the per-package conf Engineering wires, so it waits for Engineering's prototype and its own Change.

## Needs (stated, not placed)

Engineering: the info row calls `open`; it picks the check name and wiring. CHANGES owns the equivalent "open changes" machinery, not touched here.

## Not here

No WIRE, ruleset, tag or publication; no change to `route`.
