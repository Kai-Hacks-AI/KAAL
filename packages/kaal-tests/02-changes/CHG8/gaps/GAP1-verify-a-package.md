---
id: GAP1
guid: 96be2725-ad60-4cf6-9708-9a986bfb7a43
targets: [2296df8e-38aa-427c-ac33-483d8199985c]
---

# GAP1 - verify a package

**Targets:** REQ18

**Current (main):** A consumer that wants every Case of a package verified must discover the Cases itself and call `observe` once per guid.

**Target:** `kaal-tests verify <package-dir>` discovers and verifies every Case of the package and prints one `observer@1` report; no Case found is incomplete, never a pass.
