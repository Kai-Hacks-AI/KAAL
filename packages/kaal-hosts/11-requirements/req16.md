---
id: REQ16
guid: d262c431-1be3-46c9-bd0c-42335c11dd64
serves: [hosts/I2]
---

# REQ16 - HOSTS runs programs, handles files and reads archives without a shell

PACKAGES and BOOTS perform host operations themselves today, each with its own platform branches. HOSTS offers them once, the same on Linux, Windows and macOS. Each function reports what it observed; an unclassifiable answer is UNKNOWN, an invalid invocation is a `HostsError` `USAGE`. None judges a package.

- **Programs.** `runArgv(program, args, {cwd, env, input})` never uses a shell (an argument holding spaces and shell characters arrives unchanged), passes the parent environment unchanged unless `env` is given, and returns stdout and stderr as exact bytes with the exit status. A program that cannot be found is PASS with `started: false` (`program-not-found`); one that ran and failed is PASS with its status. `runNode(script, args, opts)` runs the Node that is running. `npmEntry()` finds npm's JavaScript entry (PASS with `entry`, or UNKNOWN `npm-not-found`), so npm runs through `runNode` with no shell and no `npm.cmd`.
- **Temporary folders and removal.** `systemTempDir()` names the system temporary folder; `makeTempDir(prefix)` makes a unique new folder in it. `removeTree(path)` removes a file or tree, forced (a read-only entry does not stop it; an absent path is PASS `removed: false`). On Windows it retries while a handle is briefly held; a handle that stays held is FAIL `still-in-use`.
- **Move.** `moveEntry(from, to)` renames within one volume, with the same Windows retry. An existing target is FAIL `target-exists` and is not replaced; a missing source is FAIL `source-absent`.
- **Links.** `makeLink(kind, target, path)` makes a `hard` link, a `symbolic` link, or a `junction` (a Windows folder junction; a symbolic link elsewhere). A host that refuses is FAIL `link-refused`, told plainly; an existing path is FAIL `path-exists`.
- **Inspection.** `inspectPath(path)` describes the entry itself, never what a link points to: `kind` (file, folder, link, other, absent), `size`, `mode`, and for a link `linkTarget`. `realPath` is the one field that resolves (every link on the way resolved; null when absent or broken). A Windows junction counts as a link; Windows modes are as the platform gives them.
- **Archives.** `listArchive(file)` lists a gzip tarball's entries (path, kind file, folder, link or other, size; a link's kind and target) without extracting. `extractArchive(file, folder)` extracts once into an existing empty folder. Every entry is checked first and, if any is refused, nothing is written (FAIL, naming each refusal): a path with `..`, an absolute path, a drive letter or a backslash; any link entry; a device, FIFO or other special entry; an entry under a file the archive made. It sets no owner and drops setuid, setgid and sticky bits. An archive that cannot be read is UNKNOWN. HOSTS reads the tarball itself (no tar program), so the behaviour is the same on every operating system.

The function names and shapes are the CHG20 PLAN's proposal, accepted by the CPO. Proven on Linux, Windows and macOS by TC82 (programs), TC83 (files) and TC84 (archives).
