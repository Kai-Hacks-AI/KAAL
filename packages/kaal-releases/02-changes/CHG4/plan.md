---
id: CHG4
guid: 7facb174-dd08-4f8d-9f86-f9696892d32e
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 6ee91213-ccf1-4790-855b-25de12ce9fa9
    kind: planned
    reason: GAP1 - kaal-releases declares no test:source and no test:changes; RED until the CHG4 DO
---

# PLAN CHG4 - kaal-releases runs its own Cases in the three scopes Engineering asks for

## Why

Engineering's `KAAL releases` workflow (WIRE #4598, CHG31) runs `verify releases` per package. `kaal-releases` declares `test:releases` only, so a PR that touches it gets ERROR on `test:source`. HOSTS and GUIDES already split their Cases by whole folder into `test:source`, `test:changes` and `test:releases`; this package needs the same, nothing more. Raised as a follow-up of CHG3 at Engineering's request; it does not reopen CHG3 and does not block RH1.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-scopes-missing.md) | `package.json` declares `test:releases` only; no script runs the source Cases or the Change Cases. | REQ4 (guid `66c48a5b-4b71-42f9-9873-cdabc3a93ae3`, the target the gap names): `test:source`, `test:changes` and `test:releases` run every Case of the package exactly once, split by whole folders (`02-changes/`, `02-releases/`, the rest), as HOSTS and GUIDES do. |

## What the DO does

Takes over the runner shape HOSTS and GUIDES keep in their `02-changes/<CHG>/blocks/` (one shared discovery, three thin runners; exit 2 when discovery is unfinished, an empty scope said with exit 0), with only the names adapted, and declares the three scripts. The existing Cases stay GREEN. It adds REQ4 and its Case, and changes no command behaviour. The runners are the same temporary bridge as in those packages.

## Needs (stated, not placed)

Engineering: nothing new; `verify releases` runs the scripts. A shared runner would be a PACKAGES or Engineering question, not decided here.

## Not here

No new command, dependency, WIRE or ruleset. CHG3 (the `route` command) is separate and lands on its own.
