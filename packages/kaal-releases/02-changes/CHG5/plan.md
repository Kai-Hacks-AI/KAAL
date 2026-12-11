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
| [GAP1](gaps/GAP1-no-status-command.md) | A package's releases sit in `02-releases/`, but nothing says whether one is not started, open or closed. | REQ5 (guid `0f65a503-e83f-4204-a51d-2c6194909879`, named by the gap): `kaal-releases status --root <package> --changes <file>` gives every release object its status by the two Tests, under the SHARES contract. |

## What the DO does

Adds the `status` command, the single pilot of status; no shared standard is started here, and one is to be derived later from this working evidence. It discovers release objects by their YAML frontmatter (`kind: release`, `id`, `guid`, `version`; REQ2 as amended by CHG9) wherever `<root>/02-releases` keeps them, independent of folder location. The `guid` is the reference and the `id` (`REL<n>`) is only narrative order, which may change: a pointer is resolved against the release `guid`, never against the `id` or a path. The Change facts come from the consumer's file `--changes`: for each Change, the release it targets and its delivery verdict (GREEN delivered, RED not delivered, UNKNOWN). It imports no other capability, and a report that does not fit is the consumer's transform. The answer is one `kaal-shares/result@1` result whose `detail.releases` holds, per release, `{ id, guid, version, status, changes }`: `status` is `not-started`, `open`, `closed` or `unknown`, derived and never declared, and `changes` lists the ids of the Changes that decided it.

The Change input carries an explicit completeness contract: `{ "complete": true, "changes": [...] }`, where `complete: true` is the consumer's statement that `changes` lists every Change of the package. An empty list with `complete: true` is a complete, empty inventory (every release is `not-started`); an empty or partial list without it is incomplete evidence, never an empty inventory. `not-started` and `closed` each claim something about every Change (that none targets the release, that all do and are delivered), so they need `complete: true`; without it a release is `open` only when a known targeting Change is RED, and otherwise `unknown`. A release with a UNKNOWN verdict among its Changes is `unknown` unless a RED one already makes it `open`.

PASS when every release has a status other than `unknown` (an `open` release is not a failure; the row reads `detail`). UNKNOWN when any release is `unknown`, the Change input is missing, unreadable or lacks the contract, the release inventory is incomplete (an unlistable folder, an unreadable record, a symlink, as `next` treats it), or two records carry the same `guid` (a pointer to it would be ambiguous). ERROR on misuse. Files only: no Git, no registry, no other capability, and no `published` fact (a registry read is PACKAGES' Confirm and never part of `closed`). Adds REQ5 and its permanent Case; the Skill gets one line.

## Pointer and input (Kai, 12-10: the general dependency concept)

A Change points at its release through an opaque `release:` pointer in its `change.md`. CHANGES owns that format and does not know what the pointer means; a consumer may point at another release capability's records. RELEASES is a richer way to manage the pointed-at release, not a dependency of CHANGES, and RELEASES never reads CHANGES. Only the consumer composes the two, so the dependency problem sits with the consumer, who may swap either side.

What RELEASES accepts is therefore one passed-in file of the facts it needs from that composition, nothing more: `{ "complete": true, "changes": [ { "id": "<Change id>", "release": "<pointer value>", "delivered": "GREEN" | "RED" | "UNKNOWN" } ] }`. The command resolves a pointer value to one of its own releases by the release `guid` (REQ2 as amended by CHG9), never by `REL<n>`, which is mutable narrative order, so changing a release's id does not break a Change's reference; the `release` field is read as the value of CHANGES' pointer, not a format RELEASES defines for Changes. A pointer that resolves to none of its releases is ignored (it belongs to another release capability); it never makes a release Closed. CHANGES' own format is on main now (REQ14/15, and `kaal-changes list` gives `id`, `release` and the derived `delivered` per Change), so the shape above is the consumer's transform of that listing; RELEASES adapts only its reading, never CHANGES.

## Needs (stated, not placed)

Engineering, as the composer (wiring capabilities together is Engineering's scope, not a capability's): per package, run CHANGES' listing, transform it into that file, call `status`, and choose the check name and wiring for the info row. CHANGES: nothing new, the `release:` pointer and the delivery verdict exist on main; Changes have to start naming their release for any release to leave `not-started`. The DO's permanent Case runs on fixtures.

## Optional, not in this PLAN

A "release standard" row (has a valid route) is the existing `kaal-releases route` plus a declaration check; it waits for Engineering's prototype and its own Change.

## Not here

No WIRE, ruleset, tag or publication; no change to `route`, `next` or CHANGES; no shared `status` standard and no status for any other capability's objects; no per-release Cases and no declared status.
