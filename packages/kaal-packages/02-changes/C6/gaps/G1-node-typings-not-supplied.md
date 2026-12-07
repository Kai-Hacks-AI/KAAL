---
id: C6-G1
guid: 05f9d780-49e3-49f7-9372-4a7ed08e7492
targets: [ba9e067b-7fd6-49c3-8719-6b66f3ec2508]
---

# G1 - Node typings are not supplied to declared builds

**Current:** A declared build that uses Node's modules or globals needs the consumer to bring typings or a local shim.

**Target:** PACKAGES bundles a pinned `@types/node`, wires it into the declared build and records its version in the receipt.

A declaration only: no status and no Case pointer.
