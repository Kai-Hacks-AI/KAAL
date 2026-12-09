---
id: GAP1
guid: 150c72a0-b547-434e-8e70-31dd026d79eb
targets: [6ef75799-2098-4c39-8576-57a237286e62]
---

# GAP1 - Cases of closed Changes are removed once a requirement Case holds what they delivered

**Current:** The Case files of closed Changes stay in `02-changes`, whether or not a requirement Case or TESTS already holds the behaviour. Fourteen of them check nothing that is not checked elsewhere.

**Target:** Those fourteen files do not exist, and the requirement Cases that hold the behaviour (T10, TC11, T13, TC20) do. REQ8 states the rule: a Case of a closed Change is removed once a requirement Case holds what the Change delivered, and a rule another capability owns, such as the Case standard, is not kept here.

A declaration only: no status and no Case pointer.
