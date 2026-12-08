---
id: CHG15
guid: a34d77c3-3dc3-4fb0-a7ac-849e58f273da
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 0b7803df-30e3-4df2-b9fc-bb2b7fe9c2af
    kind: planned
    reason: GAP1 - HOSTS Cases declare no abstraction and no targets; RED until the CHG15 DO
  - guid: 64f59926-50a2-4599-863d-1c928b389b43
    kind: planned
    reason: GAP2 - the GitHub Cases import a fake and hard-wire their endpoint; RED until the CHG15 DO
---

# PLAN - A HOSTS Case says what it targets, and the run chooses

## Why

Kai (2026-12-08): split what HOSTS abstracts into its own pieces and show where a Case runs against the real thing and where against a made-up one. In theory the same Case runs against a fake and against the real thing, and the run decides. Today the files, commands and host-facts Cases run on the real system, while the GitHub Cases (TC7, TC8) import a fake server and hand its address to the library, so they can never run against the real thing, and nothing in a Case says which it is. Destination is not part of this Change: Kai (2026-12-08) asked whether it is a HOSTS abstraction at all, and CHG17 moves it out, with its DO landing first.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-cases-do-not-say-what-they-target.md) | No Case declares which abstraction of HOSTS it touches or which target it supports. | A Case that touches `os` or `github` declares `hosts: abstraction` and `target` in its front matter. |
| [GAP2](gaps/GAP2-fake-is-hard-wired-into-the-cases.md) | TC7 and TC8 import a fake and pass its address. | They import no fake; the run supplies the endpoint and the target. |

## What the DO does

- Adds the two front-matter keys to every Case that touches the operating system (T1, TC14, TC17, TC42: `hosts: abstraction: os`) or GitHub (TC7, TC8: `hosts: abstraction: github`): `target` lists only what the Case really supports. Today OS Cases run real and GitHub Cases run fake. Cases that touch neither (TC2, TC3, TC6, TC45) declare neither key.
- Moves the starting of a fake out of the GitHub Cases into the run: the run injects the endpoint (and starts the fake when the target is `fake`); the Case reads it and imports no fake. With the target `real` the endpoint is the real one, and with no real key the Case is UNKNOWN, never GREEN.
- Adds REQ12 and a requirement Case that every Case declares valid keys and that a Case supporting `real` imports no fake module, so the label cannot lie.

## Not here

Which target runs at which station (pull request, nightly, publishing) and the job names that show it (`verify OS (Linux)`, `verify GitHub (fake)`, `verify hosts`): that is Engineering's workflow and the Owner's wiring choice. Also not here: the self test (CHG16) and moving destination out of HOSTS (CHG17). Also not here: a Git abstraction (a row later, once it is built), any WIRE, ruleset, tag or publication, and the release blocks of CHG9.
