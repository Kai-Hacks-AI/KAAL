---
id: REQ13
guid: 004f927e-d34b-4efd-83e0-452d3b201935
serves: [hosts/I2]
---

# REQ13 - HOSTS verifies itself from what it ships, invoked as every KAAL package is

Kai (2026-12-08): every KAAL package has a self test, invoked the same way, `kaal-<name> verify self`, so that any package is easy to understand. HOSTS ships its Cases, compiled to JavaScript (Node does not strip types under `node_modules`), and one command, `kaal-hosts verify self`, which runs them against the installed copy with plain `node --test`. The command prints what happened and exits with the exit codes of the KAAL contract: 0 when every Case passed, 1 when a Case ran and failed, 2 when the Cases could not run or hold none (UNKNOWN), 3 when the command was invoked wrongly or failed to start. `kaal-hosts help` says so. The library offers the same as a function, `verifySelf()`, which the command wraps. HOSTS stays free of KAAL dependencies: it imports no other KAAL package and defines these exit codes in its own words. It has no other command; REQ6 is narrowed to allow exactly this one.
