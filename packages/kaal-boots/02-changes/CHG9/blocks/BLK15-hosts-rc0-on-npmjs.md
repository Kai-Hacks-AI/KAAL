---
id: BLK15
guid: 38e47bd7-3713-4cde-b402-0c56053ca0fd
---

# BLK15 - HOSTS rc.0 on npmjs, with the operating-system functions BOOTS needs

**Need:** `@kaihacksai/kaal-hosts@0.0.1-rc.0` is published and confirmed on npmjs and provides every operating-system function BOOTS needs, so that the BOOTS source holds no operating-system handling of its own: it imports no `node:fs`, `node:path`, `node:os` or `node:child_process` and reaches the file system, paths and locks only through HOSTS. The functions BOOTS needs, named as needs (HOSTS decides the signatures):

1. `resolveWorkspacePath(workspace, relativePath)`: validate a workspace-relative path (no empty part, `.`, `..`, `node_modules` or `.git` part, no reserved characters), refuse a symbolic link in any existing component, and return the absolute path. A bad path (misuse) and a symbolic link (refusal) are told apart.
2. `pathKind(path)`: `absent`, `file`, `directory`, `symlink` or `other`, without following links.
3. `sameTree(left, right)`: whether two files or directory trees have the same entries, contents and executable bits.
4. `placeTree(source, target)`: copy a tree of files and directories only (any other entry kind is refused) into a staging directory beside the target and move it into place atomically; nothing is left behind on failure; the target must not exist.
5. `readText(path)`: the UTF-8 text of a file, or an empty text when it is absent.
6. `appendLineOnce(path, line)`: append a line to a text file unless it is already there, keeping the file's line ending (LF or CRLF) and mode, by staging and atomic replace.
7. `withLock(path, action)`: run an action holding an exclusive lock beside a file, released on success and on failure, failing when the lock is held.
8. `relativeLink(fromDirectory, toFile)`: the relative path from a directory to a file, with `/` separators on every platform.
9. `ensureDirectory(path)` and `realPath(path)`: create a directory with its parents, and resolve a real path.
10. `packageResource(moduleUrl, relativePath)`: the absolute path of a resource shipped beside the command, from the module's own location.

**Role:** HOSTS (published through PACKAGES Ship and Confirm)

**Kind:** product

**Blocks:** CHG9

**Evidence today:** None: HOSTS on main is a Case runtime only (`packages/kaal-hosts/13-source/run-case.mjs`), with no package and none of these functions, so there is no supplier Case and the block is UNKNOWN. These ten functions replace what `13-source/kaal.ts` does itself today (`workspacePath`, `sameTree`, `deploy`, `register`, the lock directory, `lstat`, `mkdir`, `realpath`, `relative` and `sep`). The Owner decided (7 Dec) that BOOTS keeps no operating-system handling at all and consumes HOSTS as an ordinary dependency, like SHARES; there is no staged or accepted-debt route. BOOTS adopting HOSTS is a separate BOOTS Change.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.
