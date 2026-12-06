---
id: REQ2
guid: b4efdb8b-27dc-4647-82fe-490679736a0f
---

A required input of the selected method that is missing is UNKNOWN, never defaulted. With `value-cost`, a candidate without a usable `value` or `cost` is never ranked: `order` exits 2 (UNKNOWN), names the candidate in `detail.unknown`, and states no order in `detail.order`. With no `--method` selected, `order` exits 2 (UNKNOWN) and states no order, because the consumer has not chosen one. An unsupported method name or a directory that cannot be read exits 3 (ERROR). An absent declaration is never a silent zero or a silent last place.

**Verified by:** the built `kaal-prioritises order` on a fixture with one incomplete candidate, with no method selected, with an unsupported method and on a missing directory (`TC591`).
