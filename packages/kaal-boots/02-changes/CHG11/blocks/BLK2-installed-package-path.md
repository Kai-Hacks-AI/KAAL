---
id: BLK2
guid: b364879a-911b-4347-90ae-7c9c93d65418
---

# BLK2 - The location of what an installed package ships

**Need:** HOSTS tells BOOTS where a file or directory shipped by an npm package installed in the consumer's workspace is, so that BOOTS reads the Skill it installs without building paths itself. Given the workspace, a package name and a package-relative path, the result is the absolute path, or tells that the package is not installed. A package that npm reaches through a link (pnpm, workspaces) is found; a `..` part or an absolute path in the package-relative part is refused. HOSTS decides the name and the signature; it is on HOSTS' rc.1 PLAN (#4494) and BOOTS does not duplicate it. `resolveWorkspacePath` cannot serve this: it refuses a `node_modules` part on purpose, because it is for what BOOTS writes.

**Role:** HOSTS

**Kind:** product

**Blocks:** CHG11

**Evidence today:** None: HOSTS has no such function, so the block is UNKNOWN. BOOTS reads the installed package's Skill from `<workspace>/node_modules/<package>/skills/<skill>` today; the final path component is checked with `lstat` and links earlier in the path are followed, which is how a pnpm layout works.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.
