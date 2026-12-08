---
id: REQ6
guid: 0adf0dd6-3ebd-432e-81a1-7cc6f1501811
serves: [hosts/I2]
---

# REQ6 - HOSTS is a library and depends on no KAAL package

HOSTS sits at the bottom (Kai, 2026-12-07): it is a library, or a set of libraries, and nothing more. It has no command layer and no `bin`, and it names no `@kaihacksai/*` package in any dependency field or import. A consumer that wants a command builds it, with SHARES, in its own package. HOSTS offers functions that return plain data and does not restate the SHARES contract (vocabulary, exit codes, help).
