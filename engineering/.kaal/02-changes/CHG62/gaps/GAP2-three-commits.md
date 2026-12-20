---
id: GAP2
guid: a693c4ff-9efe-4dcb-8ecd-f7d5cb3ec7fd
---

# GAP2 - the dispatch commit, the tag commit and the provenance commit are related by one stated rule

**Current (main):** the guard accepts a dispatch commit D that descends from M with the package unchanged since; the npm provenance then names D, not M (HOSTS rc.1: provenance names `19cd5309`, the authorization `beac57bd`, content identical). No rule says what Confirm must check.

**Target:** M is the tag and the authorized source (content). D is the commit the staging run was dispatched from; it descends from or equals M and the package, apart from its `02-releases` folder, is identical between M and D (already the guard). P is the commit npm's provenance names. The rule: P must equal D of the staging run, which the staging receipt records, and M must be an ancestor of or equal to P with the package unchanged between them. Confirm refuses (FAIL naming M, D and P) when P differs from the recorded D, when M is not an ancestor of P, or when the package changed between M and P. P differing from M is expected and never a failure by itself. A provenance commit that cannot be read is UNKNOWN, never PASS.

A declaration only: no status and no Test Case pointer.

**Amendment 3:** the rule stands; where each part is established changes ([GAP9](GAP9-the-provenance-commit-is-hosts-observation.md)). P is HOSTS' observation. At Confirm, P is compared with the recorded D. M's relation to D (ancestor, package unchanged) is the guard's verdict in the successful staging run, so Confirm does not resolve ancestry or a package difference again.
