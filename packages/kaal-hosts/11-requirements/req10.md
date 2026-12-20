---
id: REQ10
guid: 36bc0733-c9cd-4666-8c75-a70ea86e5377
serves: [hosts/I3]
---

# REQ10 - HOSTS does the file-system and path work that differs between operating systems

Packages hold no operating-system handling of their own: they import no `node:fs`, `node:path`, `node:os` or `node:child_process` for this work and reach files, paths and locks through the public library of `@kaihacksai/kaal-hosts`. BOOTS named ten needs (its CHG9 BLK15); HOSTS decides the signatures, and they are the same on every operating system. Whatever differs between hosts (separators, links, the executable bit, atomic replacement, line endings) is decided here and never by the caller.

1. `resolveWorkspacePath(workspace, relativePath): string` returns the absolute path of a workspace-relative path. A path with an empty part, `.`, `..`, `node_modules` or `.git` part, or a character reserved on any supported host, is misuse and throws `HostsError` with `code: 'INVALID_PATH'`. A symbolic link in any existing component is a refusal, `code: 'SYMLINK_REFUSED'`. The two are told apart.
2. `pathKind(path): 'absent' | 'file' | 'directory' | 'symlink' | 'other'`, without following links.
3. `sameTree(left, right): boolean` is true when two files or two directory trees have the same entries, the same contents and the same executable bit where the host has one. A host without an executable bit compares none.
4. `placeTree(source, target): void` copies a tree of files and directories only into a staging directory beside the target and moves it into place atomically. Any other entry kind is refused (`code: 'UNSUPPORTED_ENTRY'`), an existing target is refused (`code: 'TARGET_EXISTS'`), and on any failure nothing is left behind.
5. `readText(path): string` is the UTF-8 text of a file, or the empty text when it is absent.
6. `appendLineOnce(path, line): boolean` appends the line unless a line equal to it is already there, keeps the file's line ending (LF or CRLF) and, where the host has them, its mode, by staging and atomic replacement, and says whether it appended.
7. `withLock(path, action): Promise` runs the action holding an exclusive lock beside the file. The lock is released on success and on failure. A lock that is held fails the call (`code: 'LOCK_HELD'`) and does not run the action.
8. `relativeLink(fromDirectory, toFile): string` is the relative path from a directory to a file, with `/` separators on every host.
9. `ensureDirectory(path): void` creates a directory with its parents. `realPath(path): string` resolves a real path.
10. `packageResource(moduleUrl, relativePath): string` is the absolute path of a resource that ships beside the command, derived from the module's own location.
11. `relativePath(root, path): string | null`, `fileName(path): string` and `listFiles(directory): string[]` read a path as text, the same on every host. `/`, `\` and repeated separators are one separator, `.` parts are dropped and `..` parts are resolved; no file is touched by the first two. `relativePath` returns the path below `root` with `/` separators (`''` when equal), and `null` when `path` is not below `root` (a different drive or root, or a `..` that leaves it, even if later parts lead back in; a drive letter is compared without regard to case). `fileName` is the last part, trailing separators ignored, `''` for a root. `listFiles` lists every regular file below a directory, relative to it, with `/` separators, sorted by code unit, so one tree lists the same on every host; a directory that is not one is `code: 'NOT_A_DIRECTORY'`, a symbolic link or special entry is `code: 'UNSUPPORTED_ENTRY'`, and a name that holds a `\` is `code: 'INVALID_PATH'`, because where that is a legal name it cannot be told from a separator.
12. `readBytes(path): Uint8Array | null` is the exact bytes of a file, `null` when it is absent; a directory is `code: 'NOT_A_FILE'`.
13. `listEntries(directory): { name, kind }[]` lists the entries of one directory, one level, with `pathKind`'s kind (links are not followed), sorted by code unit; a directory that is not one is `code: 'NOT_A_DIRECTORY'`.
14. `joinPath(base, ...parts)`, `parentPath(path)` and `absolutePath(path)` give paths in the host's own form, for use with the host's file functions. Their input is read as item 11 reads it (`/` and `\` alike, `.` dropped, `..` resolved); `parentPath` of a root is the root; `absolutePath` resolves a relative path against the working directory and leaves an absolute one absolute. None touches a file.
15. `writeText(path, text): void` writes UTF-8 text, replacing the file by staging beside it and moving it into place, and keeps its mode where the host has one; a missing folder is `code: 'NOT_A_DIRECTORY'`.

Every failure the library names is a `HostsError` with a `code`; a failure it cannot classify is thrown as it is and is never reported as one of the codes.
