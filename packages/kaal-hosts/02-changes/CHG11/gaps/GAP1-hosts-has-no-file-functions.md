---
id: GAP1
guid: 2d8d8b6f-3010-4815-9525-8796c034c087
targets: [36bc0733-c9cd-4666-8c75-a70ea86e5377]
---

# GAP1 - HOSTS has no file-system and path functions

**Current:** The public library of HOSTS holds only `runCommand`. BOOTS carries its own file, path and lock handling in `kaal.ts`.

**Target:** The library provides the ten functions of REQ10.

A declaration only: no status and no Case pointer.
