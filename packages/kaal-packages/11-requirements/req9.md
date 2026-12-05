---
id: REQ9
guid: ba9e067b-7fd6-49c3-8719-6b66f3ec2508
---

# REQ9 - Node declarations for declared builds

A declared TypeScript build can use Node's built-in modules and globals without the consumer installing, declaring or shimming Node typings. PACKAGES bundles a pinned `@types/node`, verifies its version, wires it into the declared build and records its name and version beside the compiler in the Pick receipt. A build that cannot find the bundled declarations yields no successful receipt. A consumer that declares its own `types` keeps them.
