---
id: REQ2
guid: b4efdb8b-27dc-4647-82fe-490679736a0f
---

A candidate that does not declare a usable `value` or `cost` is never ranked and never given a default. `order` exits 2 (UNKNOWN), names the candidate in `detail.unknown`, and states no order in `detail.order`. A directory that cannot be read exits 3 (ERROR). An absent declaration is never a silent zero or a silent last place.

**Verified by:** the built `kaal-prioritises order` on a fixture with one incomplete candidate and on a missing directory (`TC591`).
