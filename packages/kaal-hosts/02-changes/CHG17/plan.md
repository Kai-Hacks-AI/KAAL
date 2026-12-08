---
id: CHG17
guid: 079a3414-cb25-456f-9e0a-72bcc6ce80e0
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 7131a64d-2d89-42c7-9bd6-773798a6291a
    kind: planned
    reason: GAP1 - HOSTS still carries the destination abstraction; RED until the CHG17 DO
---

# PLAN - Destination is not a HOSTS abstraction

## Why

Kai (2026-12-08): HOSTS offers the operating system, Git and GitHub. Reading what a distribution destination (the npmjs registry) holds is the need of PACKAGES' Confirm, not an abstraction of the host, and Kai does not see it as one of HOSTS'. CHG6 put `readDestination` and `retrieveDestination` (REQ9, TC20, a loopback fake registry) in HOSTS. They move out of HOSTS, and PACKAGES takes the need back into its backlog for when it is in focus again.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-hosts-carries-a-destination.md) | HOSTS exports `readDestination` and `retrieveDestination`, with REQ9, TC20 and a fake registry. | HOSTS carries nothing of a destination: no function, no requirement, no Case, no fixture. |

## What the DO does

- Removes `13-source/destination.ts`, its exports from `13-source/index.ts`, REQ9 (`11-requirements/req9.md`), TC20 and `fixtures-destination`.
- Changes nothing else in the shipped package. HOSTS depends on nothing from KAAL, so nothing in HOSTS imports it.

## Consequences, handled elsewhere

- PACKAGES gets a backlog need: observe and retrieve what npmjs holds, for Confirm (the coordinator records it; PACKAGES is out of focus for now).
- CHG9 BLK15 (confirm of the published release) names `kaal-hosts destination read`. It stays UNKNOWN as before and needs its own narrow amendment, which is not part of this Change.
- This DO lands before the CHG15 DO, so the Cases CHG15 declares no longer include TC20.

## Not here

Any WIRE, ruleset, tag or publication, and the release blocks of CHG9.
