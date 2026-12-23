---
id: CHG30
guid: bcde6c54-8d48-4675-8e8d-24d449bf8942
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Test Cases this PLAN declares as debt.
debt:
  - guid: 8cedf0fd-c55e-4c61-a75d-404cb931fee0
    kind: planned
    reason: GAP1 - HOSTS cannot run Node's test runner with a reporter module given by path; RED until the CHG30 DO
  - guid: 3261ddb6-5cd0-45f0-a53f-e41873687d31
    kind: planned
    reason: GAP2 - HOSTS has no file bytes, one-level entries, path composition or text writing; RED until the CHG30 DO
---

# PLAN - HOSTS gives GUIDES the rest of what it needs to touch no operating system

## Why

GUIDES CHG30 (BLK1, role HOSTS): Kai (2026-12-20), on #5272, "idea is to have guides use hosts and guides therefore is itself OS agnostic". REQ10 already says packages hold no operating-system handling of their own; GUIDES does, and #5272 is the result: on Windows, GUIDES hands `node --test --test-reporter=` an absolute path, Node's loader reads `C:` as a URL scheme, and every `verify skill` is ERROR. Reproduced on Windows 11, Node 24.20.0 (2026-12-20): the bare path fails with `ERR_UNSUPPORTED_ESM_URL_SCHEME`, a `file:///` URL loads. A module specifier is exactly the kind of thing that differs between hosts, so HOSTS decides it, once.

GUIDES' inventory (GUIDES CHG30, Observed) found four more needs HOSTS' library does not cover. Everything else GUIDES does is already offered (`runArgv`, `runNode`, `readText`, `pathKind`, `inspectPath`, `realPath`, `relativePath`, `fileName`, `listFiles`, `placeTree`, `ensureDirectory`, `makeTempDir`, `removeTree`, `packageResource`).

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-node-test-runner.md) | `runNode` runs a script; a caller who wants Node's test runner builds the `--test` arguments itself, including the reporter specifier, which differs between hosts. | REQ16 gains `runNodeTests`: Node's test runner, with a reporter module given by path or a built-in reporter by name, the same on every host. |
| [GAP2](gaps/GAP2-missing-file-and-path-functions.md) | No function reads a file's bytes, lists one directory's entries with their kind, composes a path, or writes a text file. | REQ10 items 12 to 15: `readBytes`, `listEntries`, `joinPath`/`parentPath`/`absolutePath`, `writeText`. |

Change Test Cases: [TC103](gaps/GAP1-no-node-test-runner.case.test.ts) and [TC104](gaps/GAP2-missing-file-and-path-functions.case.test.ts), RED today (the functions do not exist), dying with the Change. Before this PLAN was raised, both were run on Windows against a throwaway implementation outside the package (7 of 7 passed), so they are RED for the missing functions and not for a fault of their own; that implementation is not the DO.

## What the DO does

Adds to `13-source/commands.ts` and `13-source/files.ts`, exports them from the index and the README declarations, and extends REQ16 and REQ10:

1. **`runNodeTests(files, options): Done`** (REQ16). Runs `node --test` with the Node that is running, on the given test files, through `runArgv` (no shell). `options` is `RunOptions` plus exactly one optional reporter: `reporter`, a built-in reporter name passed as given (`spec`, `tap`, `dot`, `junit`, `lcov`; another name is `USAGE`), or `reporterModule`, a path to a reporter module, which HOSTS turns into a `file:` URL on every host. Both given is `USAGE`; neither uses Node's default. The run always reports on its own: `NODE_TEST_CONTEXT` is removed from the environment it is given (or inherits), because a run started from inside another test run otherwise reports to the outer runner and its standard output stays empty. GUIDES deletes that variable itself today in two places. The result is `runArgv`'s: stdout and stderr captured as bytes, the exit status for the caller to judge. Test files are passed as paths, which Node accepts on every host.
2. **`readBytes(path): Uint8Array | null`** (REQ10 item 12): the exact bytes of a file, `null` when it is absent; a directory is `code: 'NOT_A_FILE'`.
3. **`listEntries(directory): { name: string; kind: PathKind }[]`** (REQ10 item 13): the entries of one directory, one level, with `pathKind`'s kind (links not followed), sorted by code unit; a directory that is not one is `code: 'NOT_A_DIRECTORY'`.
4. **`joinPath(base, ...parts): string`, `parentPath(path): string`, `absolutePath(path): string`** (REQ10 item 14): paths in the host's own form, for use with the host's file functions. Input is read as item 11 reads it (`/` and `\` alike, `.` dropped, `..` resolved). `parentPath` of a root is the root. `absolutePath` resolves a path a user gave against the working directory and leaves an absolute one absolute. None touches a file.
5. **`writeText(path, text): void`** (REQ10 item 15): writes UTF-8 text, replacing the file by staging beside it and moving it into place, as `appendLineOnce` does; a missing parent is `code: 'NOT_A_DIRECTORY'`.

The requirement Test Cases (benign and hostile, as CHG29's) ship with the package, labelled `os`, so the installed self test runs them on Linux, Windows and macOS. For `runNodeTests` that means #5272's case runs on Windows in HOSTS: a reporter module under a folder whose path holds a space and a drive letter loads and reports.

## Evidence

Three-OS evidence is the existing `kaal-hosts` workflow rows (`verify-os-windows` among them): the shipped Test Cases run in `verify self` on each operating system; the Change Test Cases run in the source row. This Change adds no workflow file. The DO states which rows ran when it is raised.

## Standard check

Checked on main: `runNode` and `runArgv` cover programs but not the test runner's reporter; `readText` returns text only; `listFiles` is recursive and files only; `resolveWorkspacePath` composes only workspace-relative paths and refuses `node_modules`, so it cannot address an installed Skill; nothing writes a whole file. HOSTS uses `node:path`, `node:fs`, `node:url` and `node:child_process` inside, so no library is added and callers import none.

## Release

GUIDES' BLK1 needs these on npmjs, not only on main. After the ACT, HOSTS releases the version that holds them through `release.yml` (Trusted Publishing; HOSTS is already published). That release is its own decision and is not made here.

## Not here

GUIDES' own change (GUIDES CHG30 DO), any judgement about what a test result means, Node's test-runner options other than the reporter, and any release, tag, WIRE or publication.
