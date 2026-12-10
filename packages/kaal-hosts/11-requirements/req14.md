---
id: REQ14
guid: 7858cfb1-3fe5-41fc-89d5-0d56f5a264e6
serves: [hosts/I2]
---

# REQ14 - A TypeScript consumer uses the installed package without a local shim

The installed package ships TypeScript declarations for its public library, emitted from the source by the build (never written by hand), and `exports` names them (`types`). A TypeScript consumer that installs the packed tarball into an empty folder type-checks against the public library and its results with no local declaration shim: a call that matches the declarations type-checks, and a call that does not (a wrong argument type) is a type error, so the declarations are in force and not `any`. The README states, for every public export, the declaration the build emits, so a reader learns a function's parameters and return type from the README alone. `AGENTS.md` names no file the package does not ship.

The consumer Case installs the real packed tarball with npm (offline: HOSTS has no dependency), and checks the consumer with the TypeScript compiler on Linux, Windows and macOS. Proven by TC86; the README against the declarations by TC63 while CHG19 is open and by TC86 after.
