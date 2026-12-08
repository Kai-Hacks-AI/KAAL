---
id: REQ11
guid: df618bcb-f153-4243-b0c3-7ff3fc7a3b5d
serves: [hosts/I2]
---

# REQ11 - HOSTS builds itself and tests itself with nothing but HOSTS

Kai (2026-12-08): the evidence that HOSTS works on each operating system must need nothing but HOSTS. A checkout of the package alone installs its locked dependencies, builds itself and runs its Cases with plain `node --test`, on Linux, Windows and macOS. The package declares its own compiler as a locked development dependency, a `build` script and a `test` script, and needs no other package of the repository, no runner and no report format.
