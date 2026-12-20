---
id: REQ13
guid: 8785e3af-3f06-43d3-8bbe-2509727da5d2
---

The package declares `test:source` and `test:changes` in `package.json`, so that a consumer verifies it without knowing its layout. `test:source` runs the requirement and source Cases of the package and none of the Cases under the changes folder or of the fixtures; `test:changes` runs the Cases under the changes folder. Together with the consumer's call they are the only way the consumer runs the package's Cases.

**Verified by:** a Case that reads `package.json` and checks both declarations and what each covers.
