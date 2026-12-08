---
id: CHG20
guid: 7dc8bef7-8ce4-41ab-9774-3a63d3b80474
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: b9b8f2f8-0f1b-4ca1-9a01-6559064cd06b
    kind: planned
    reason: GAP1 - HOSTS cannot run a program by argument list and return bytes; RED until the CHG20 DO
  - guid: 37d3b5f8-739e-436a-ab7b-df94f422dbbc
    kind: planned
    reason: GAP2 - HOSTS cannot run Node or npm without a shell; RED until the CHG20 DO
  - guid: ed4d2b75-34a2-4998-beef-713cde0116d9
    kind: planned
    reason: GAP3 - HOSTS cannot make temporary folders or remove trees reliably; RED until the CHG20 DO
  - guid: 9cda4941-d712-46ba-a7d0-b96e9cef8d6f
    kind: planned
    reason: GAP4 - HOSTS cannot move an entry safely on Windows; RED until the CHG20 DO
  - guid: 96040eec-e082-42f3-9aca-b1ec4e1e247f
    kind: planned
    reason: GAP5 - HOSTS cannot create hard or symbolic links; RED until the CHG20 DO
  - guid: ba376631-b598-4d30-a94b-a728903385f5
    kind: planned
    reason: GAP6 - HOSTS cannot inspect a path without following links; RED until the CHG20 DO
  - guid: fd41b5e3-fb18-4cf9-bbd4-9b71e869acbe
    kind: planned
    reason: GAP7 - HOSTS cannot list a tarball safely; RED until the CHG20 DO
  - guid: 798c0469-44c1-4b9c-814c-498b70478976
    kind: planned
    reason: GAP8 - HOSTS cannot extract a tarball safely in one pass; RED until the CHG20 DO
---

# PLAN - HOSTS offers files, commands and archives that PACKAGES needs (rc.1)

## Why

PACKAGES' needs on HOSTS rc.1 (`/mnt/project-files/packages/hosts-needs/packages-needs-on-hosts-rc1-2026-12-08.md`) name host operations its Pick, Pack, Ship and Confirm perform themselves: run programs by argument list, run Node and npm without a shell, temporary folders and forced removal, rename with the Windows retry, links, path inspection, and tarball listing and extraction. Kai (2026-12-08): HOSTS abstracts Windows, Linux and macOS; if BOOTS or PACKAGES need it, HOSTS raises it. This is the priority group of the needs (OS1, OS2, OS4 to OS6, OS9, AR1, AR2). OS3 (bytes/mode write), OS7 (copy with filter), OS8 (readdir) and AR3 follow in a later Change.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-argv-command-bytes.md) | `runCommand` takes a command line and returns text. A caller that needs no shell or binary output (a tarball on stdout) must spawn the program itself. | `runArgv(program, args, {cwd, env, input})` never uses a shell, passes the parent environment unchanged unless told otherwise, and returns stdout as bytes, stderr, the exit status and whether the program started. A missing program is told apart from a program that ran and failed. (PACKAGES OS1) |
| [GAP2](gaps/GAP2-node-and-npm-without-shell.md) | Callers pick `npm` or `npm.cmd` by platform and use `shell: true` on Windows. | `runNode(script, args, opts)` runs the Node that is running; `npmEntry()` locates npm's JavaScript entry (or reports UNKNOWN when it cannot), so npm runs through `runArgv` with no shell on every OS. (OS2) |
| [GAP3](gaps/GAP3-temp-and-remove.md) | Callers use mkdtemp, tmpdir and rm themselves and fail on Windows when a handle is briefly held. | `makeTempDir(prefix)` creates a unique folder under the system temporary folder; `systemTempDir()` names it; `removeTree(path)` removes a file or tree, forced, and retries on Windows while a handle is held. (OS4) |
| [GAP4](gaps/GAP4-rename-with-retry.md) | Callers rename directly and meet EPERM or EBUSY on Windows. | `moveEntry(from, to)` renames within one volume, with the Windows retry, and reports a failure plainly. (OS5) |
| [GAP5](gaps/GAP5-links.md) | Callers call link and symlink (and junction on Windows) themselves. | `makeLink(kind, target, path)` creates a hard link, a symbolic link, or a junction on Windows, and reports when the OS refuses. (OS6) |
| [GAP6](gaps/GAP6-inspect-path.md) | `pathKind` and `realPath` exist, but size and mode are not reported. | `inspectPath(path)` returns kind (file, folder, link, other, absent), size, mode, and the real path, never following a link. (OS9) |
| [GAP7](gaps/GAP7-archive-list.md) | Callers run `tar -tf` and parse its text. | `listArchive(file)` lists a gzip tarball's entries with kind (file, folder, link, other) and size, and shows links without extracting. (AR1) |
| [GAP8](gaps/GAP8-archive-extract.md) | Callers run `tar -xf` per file or per run. | `extractArchive(file, folder)` extracts once into an empty folder: no entry lands outside it, links are refused, and the result names what was refused. (AR2) |

## What the DO does

- Adds one module per group and exports the functions from the public library with declarations and README shapes (CHG19 sets the standard).
- Results use HOSTS' vocabulary: an observed fact is a fact; a missing program, an unreadable path or an answer HOSTS cannot classify is UNKNOWN or an execution error, never a guess.
- The integrity policy stays with PACKAGES: HOSTS refuses unsafe archive entries as a host safety property (escape, links) and says what it refused; it judges nothing about a package.
- Every function is proven on Linux, Windows and macOS, including the Windows-only paths (retry, junction, `npm.cmd`), by the three-OS Case run.
- Adds REQ16 (guid `d262c431-1be3-46c9-bd0c-42335c11dd64`, the target the gaps name) stating these functions, and its requirement Case, proven on Linux, Windows and macOS.

## Amendment 1 - behaviour is proven, and `inspectPath` is exact (CPO review 2026-12-08)

**Change:** the permanent requirement Case (REQ16) and GAP6.
**From:** the requirement Case was only described as "proven on three operating systems", and GAP6 said `inspectPath` returns the real path "never following a link" without saying which parts follow.
**To:** REQ16's Case proves actual behaviour on Linux, Windows and macOS, not export names:
- `runArgv`: no shell is involved (an argument holding spaces and shell characters arrives unchanged), stdout comes back as the exact bytes (including non-UTF-8 bytes), the exit status and stderr are returned, a missing program is told apart from a program that ran and failed, and the environment passes unchanged.
- `runNode`/`npmEntry`: a script runs with the running Node; npm runs through its entry without a shell, including where `npm.cmd` exists; a layout where npm cannot be found is UNKNOWN.
- `makeTempDir`/`removeTree`: unique folders under the system temp folder; forced removal of a tree with a read-only entry; on Windows, removal succeeds while a handle is briefly held (the retry), and a handle that stays held is reported, not hidden.
- `moveEntry`: same-volume move with the retry; an existing target is reported plainly.
- `makeLink`: a hard link shares content; a symbolic link or junction resolves; a host that refuses is reported, and a Windows host without the privilege is not asked for symbolic links.
- Archives, refusal and no escape: `listArchive` reports kind and size and shows a symbolic link, hard link and folder entry without extracting. `extractArchive` extracts into an empty folder only, refuses (and extracts nothing, or says exactly what was written) an entry with `..`, an absolute path, a drive letter, a link whose target leaves the folder, a link entry at all, and a path that would pass through a link made earlier in the same archive; it never sets another owner; an archive that cannot be read is UNKNOWN. Each refusal is a fixture archive the Case builds, and the folder outside the target is checked afterwards to hold nothing new.

`inspectPath(path)` semantics: `kind`, `size` and `mode` describe the entry at `path` itself, never what a link points to (lstat). A symbolic link or junction is `kind: link`, with its stored target text reported as `linkTarget` and not followed. `realPath` is the one field that resolves: it is the canonical path with every link on the way resolved, including a link at the last part, and it is null when the path is absent or a link in it is broken. A caller therefore reads the entry from `kind`, `size`, `mode` and the canonical location from `realPath`; the two are never mixed. The Windows junction counts as a link, and a mode on Windows is reported as the platform gives it (unknown bits are absent, not guessed).
**Because:** CPO review of #4490.
**Case:** GAP6's text now states these semantics; TC72 stays an export check (RED today) and REQ16's Case carries the behaviours. Both are RED today. Function names stay proposals for the CTO.

## Open for the DO

Exact names and return shapes above are the PLAN's proposal; the CPO may rename them. How `npmEntry` finds npm on each OS, and which tar behaviours (GNU, bsdtar, pax headers) the safe extractor must handle, are settled by evidence in the DO.

## Not here

Hashing, JSON and argument parsing, the integrity policy, any consumer migration (BOOTS and PACKAGES adopt in their own Changes), OS3, OS7, OS8 and AR3, git (CHG21), npm (CHG18), any WIRE, ruleset, tag or publication.
