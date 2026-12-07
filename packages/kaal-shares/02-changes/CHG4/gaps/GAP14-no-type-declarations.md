---
id: GAP14
guid: 2daf8cc5-3548-477b-993d-a9d36eb1a7ff
targets: [f5225254-27dc-4acb-a9de-4503611cbb95]
---

# GAP14 - the tarball ships no type declarations

**Targets:** REQ13

**Current (main):** the built package carries JavaScript only. A strict TypeScript consumer fails with TS7016 on `@kaihacksai/kaal-shares`, so Engineering compiles SHARES from the checkout as a stopgap (need noted by the CPO on #4263).

**Target:** declarations ship beside the library and the manifest names them, as REQ13 states.
