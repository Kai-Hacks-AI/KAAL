---
id: T10
guid: 0397459f-ff47-43cc-8689-52307946f1d0
verifies: [ba9e067b-7fd6-49c3-8719-6b66f3ec2508]
---

# T10 - Node typings are supplied to a declared build

Install the PACKAGES tarball offline into a consumer with no `@types/node`. Pick a fixture that declares a TypeScript build importing `node:fs` and using `process`. Expect a successful receipt that records the typings name and version beside the compiler, and emitted JavaScript that runs on Node 24 or later. With the bundled declarations missing or another version in a tarball variant, expect no successful receipt. A project that declares its own `types` keeps them. The Case uses only the installed command and its documented outputs.
