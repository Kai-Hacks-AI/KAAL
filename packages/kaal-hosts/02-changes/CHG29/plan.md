---
id: CHG29
guid: 326c0043-3478-4b72-84f6-5a7253223d7b
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Test Cases this PLAN declares as debt.
debt:
  - guid: 53ccbdc8-f6f0-421c-b2da-08f408874a17
    kind: planned
    reason: GAP1 - HOSTS has no portable path functions (relative path, final file name, file listing); RED until the CHG29 DO
---

# PLAN - HOSTS gives packages one portable way to cut a path and list files

## Why

GUIDES CHG27 (PLAN #5211, BLK1, role HOSTS): the evaluation rules split a run path on `/` and so misjudge a Windows path with `\` (the `RUN_FILE_NAME` defect, KHAI PLAYS #45 and #47). Kai (2026-12-15): HOSTS sits at the bottom and other packages never reimplement what it owns, so GUIDES waits for HOSTS to place a portable path function with its Test Cases GREEN on main. REQ10 already says that whatever differs between hosts (separators first) is decided here and never by the caller; today HOSTS only offers `relativeLink` (a path between two real locations) and `resolveWorkspacePath` (accepts `/` only). A path that arrives as text, in a report or from another host, cannot be cut portably.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-portable-path-functions.md) | No function reads a path as text with `/` and `\` alike. A caller splits on one separator and gets a different answer for the same path on another host. | Three functions in the public library, identical results whatever mix of `/` and `\` the input uses and on every host: `relativePath(root, path)`, `fileName(path)` and `listFiles(directory)`, as REQ10 item 11. |

Change Test Case: [TC101](gaps/GAP1-no-portable-path-functions.case.test.ts), RED today (the functions do not exist), dying with the Change. The target is REQ10 (guid `36bc0733-c9cd-4666-8c75-a70ea86e5377`), which the DO extends by item 11.

## What the DO does

Adds to `13-source/files.ts` and exports from the index and the README declarations:

1. `relativePath(root, path): string | null` reads both arguments as text, touches no file, accepts `/` and `\` and repeated separators as one separator, drops `.` parts, and returns the path below `root` with `/` separators (`''` when equal). `null` when `path` is not below `root` (a different drive or root, or a `..` that leaves it). Parts are compared exactly, except a drive letter, which is compared without regard to case.
2. `fileName(path): string` is the last part of the text path, trailing separators ignored, `''` for a root.
3. `listFiles(directory): string[]` lists every regular file below a directory, relative to it, with `/` separators, sorted by code unit, so one tree lists the same on every host. A symbolic link or special entry is refused (`code: 'UNSUPPORTED_ENTRY'`, as in `placeTree`), and so is a file name that holds a `\` (`code: 'INVALID_PATH'`: on a host where that is a legal name it cannot be told from a separator).

The requirement Test Case (benign: the same `a\b/c.txt` forms give one answer; hostile: `..` leaving the root, a different drive, a `\` in a name, a symbolic link) is shipped with the package, labelled `os`, and so runs in the installed self test on Linux, Windows and macOS. No dependency is added, no node module outside HOSTS is needed by callers, and nothing is decided about GUIDES' rules: GUIDES calls these and drops its own split.

## Evidence

Three-OS evidence is the existing `kaal-hosts` workflow rows: the shipped Test Case runs in `verify self` on each operating system. The Change Test Case runs in the source row. Engineering is changing that workflow in parallel; this Change adds no workflow file and does not depend on it, and the DO states which rows ran when it is raised.

## Standard check

Checked on main: `relativeLink` covers real locations and `resolveWorkspacePath` covers workspace-relative input with `/` only; no existing function reads a text path with both separators, none lists a tree. Node's `path.win32` and `path.posix` can do the cutting; HOSTS uses `node:path` inside, so no library is added and callers import none.

## Not here

GUIDES' own change (CHG27 DO), any rule about what a path means to a caller, case-insensitive file names, UNC and device paths beyond treating them as parts, and any release, tag, WIRE or publication.
