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
    reason: GAP2 - the GitHub and destination Cases import a fake and hard-wire their endpoint; RED until the CHG15 DO
---

# PLAN - A HOSTS Case says what it runs against, and the run chooses

## Why

Kai (2026-12-08): split what HOSTS abstracts into its own pieces and show where a Case runs against the real thing and where against a made-up one. In theory the same Case runs against a fake and against the real thing, and the run decides. Today the files, commands and host-facts Cases run on the real system, while the GitHub (TC7, TC8) and destination (TC20) Cases import a fake server and hand its address to the library, so they can never run against the real thing, and nothing in a Case says which it is.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-cases-do-not-say-what-they-run-against.md) | No Case declares what it tests or what it can run against. | Every Case declares `abstraction` and `runs-against` in its front matter. |
| [GAP2](gaps/GAP2-fake-is-hard-wired-into-the-cases.md) | TC7, TC8 and TC20 import a fake and pass its address. | They import no fake; the run supplies the endpoint and the target. |

## What the DO does

- Adds the two front-matter keys to every Case of HOSTS, with `runs-against` listing only what the Case really supports.
- Moves the starting of a fake out of the GitHub and destination Cases into the run: the run injects the endpoint (and starts the fake when the target is `fake`); the Case reads it and imports no fake. With the target `real` the endpoint is the real one, and with no real key the Case is UNKNOWN, never GREEN.
- Adds REQ12 and a requirement Case that every Case declares valid keys and that a Case supporting `real` imports no fake module, so the label cannot lie.

## Not here

Which target runs at which station (pull request, nightly, publishing) and the job names that show it (`verify GitHub (fake)`, `verify GitHub (real)`): that is Engineering's workflow and the Owner's wiring choice. Also not here: a Git abstraction, any WIRE, ruleset, tag or publication, and the release blocks of CHG9.
