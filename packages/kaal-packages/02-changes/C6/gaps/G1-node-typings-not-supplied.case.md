---
id: T-C6-G1
guid: 3e70343d-8c8f-4408-b63c-9fd6d38805a3
verifies: [05f9d780-49e3-49f7-9372-4a7ed08e7492]
---

# T-C6-G1 - G1 is closed

Change Case of C6: it tests the delta directly and dies with the Change. Install the PACKAGES tarball offline into a consumer that has no `@types/node`, and run Pick through the installed command on a fixture whose declared TypeScript build imports `node:fs` and uses `process`, with no local shim. The gap is closed when Pick succeeds without a shim and the receipt records the typings name and version. It runs and reads no other Case. It is described now and made executable in the DO.