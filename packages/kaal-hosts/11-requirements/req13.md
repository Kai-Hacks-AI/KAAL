---
id: REQ13
guid: 004f927e-d34b-4efd-83e0-452d3b201935
serves: [hosts/I2]
---

# REQ13 - HOSTS verifies itself from what it ships

Kai (2026-12-08): HOSTS misses the self test that GUIDES and SHARES have. A consumer who installed the package can ask it to run its own Cases against the installed copy and learn whether HOSTS works on that machine and operating system. The package ships its Cases, compiled to JavaScript (Node does not strip types under `node_modules`), and its public library offers `verifySelf()`, which runs them with plain `node --test` and reports PASS when every Case passed, FAIL when a Case ran and failed, and UNKNOWN when the Cases could not run or hold none. HOSTS still has no command line, no bin and no dependency on another KAAL package: the self test is a library function, and a consumer that wants a command wraps it.
