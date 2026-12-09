---
id: GAP1
guid: 2503baab-0871-4fa9-842c-45771cbb2cdc
targets: [e78c732d-ae3b-4a66-a526-e69b3cfc8745]
---

# GAP1 - HOSTS cannot tell where an installed package ships a file

**Current:** No function resolves a file shipped by an npm package installed in a consumer's workspace. `resolveWorkspacePath` refuses a `node_modules` part on purpose and `packageResource` works from the running module, not from the consumer's workspace.

**Target:** `installedPackagePath(workspace, packageName, relativePath)` returns the absolute path of what the package ships at `relativePath`, or says the package (or the path) is not installed. A package npm reaches through a link (pnpm, workspaces, a hoisted parent `node_modules`) is found. A `..` part or an absolute `relativePath` is refused, and so is a package name that is not a valid npm name.

A declaration only: no status and no Case pointer.
