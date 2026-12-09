---
id: REQ18
guid: e78c732d-ae3b-4a66-a526-e69b3cfc8745
serves: [hosts/I2]
---

# REQ18 - HOSTS tells where an installed package ships a file

BOOTS reads the Skill it installs from what an npm package ships in the consumer's workspace. `resolveWorkspacePath` refuses a `node_modules` part on purpose (it is for what a caller writes) and `packageResource` works from the running module, so neither serves this.

`installedPackagePath(workspace, packageName, relativePath)` finds the package the way Node does, through each `node_modules` from the workspace upward, and joins `relativePath` to it. A link to the package (a pnpm store, a workspace link) is legitimate: its real path is the **resolved package root**. The real path of what is asked for must lie inside the resolved package root, compared by path parts (never by string prefix, so `pkg-evil` is not inside `pkg`). A link inside the package that stays inside it is followed; one that leaves it, in the last part or an earlier part, is refused (FAIL `escapes-package-root`). A link loop or a dangling link is reported (FAIL `link-loop`, `link-dangling`), never followed forever. The result is PASS with the logical path, the real path and the resolved package root; a package that is not installed is PASS with `installed: false` (`package-not-installed`), and a package without that path is PASS with `shipped: false` (`path-not-shipped`), both observed facts. A folder that cannot be read is UNKNOWN, never "not installed". A `..` part, an absolute `relativePath` or a name that is not an npm package name is an invalid invocation (`HostsError` `USAGE`). It reads only and judges nothing about the package.
