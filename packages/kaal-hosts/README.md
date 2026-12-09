# @kaihacksai/kaal-hosts

KAAL HOSTS abstracts the operating system, Git, GitHub and npmjs. It is a library with one command, `kaal-hosts verify self`, which runs the Cases the package ships against the installed copy. The installed self test covers operating-system compatibility (TC14 commands, TC17 host facts, TC42 files and paths) the GitHub logic against a local fake (TC2, TC3, TC6, TC7, TC8) and the npmjs logic against a local fake registry and a fake npm (TC80). `kaal-hosts verify self --abstraction os|github|npmjs` runs only the shipped Cases that carry that label (REQ12); the Cases that touch neither run only without it. It does not verify a real GitHub and it does not verify the repository (requirements, changes, release blocks). A pass says HOSTS works on this machine and its GitHub logic holds up to the local wire, nothing more (exit 0 pass, 1 fail, 2 UNKNOWN, 3 wrong invocation; `kaal-hosts help`). It has no dependency on another KAAL package.

Every function behaves the same on Linux, Windows and macOS. What differs between hosts is decided here and never by the caller.

- Results: `{ outcome: 'PASS' | 'FAIL' | 'UNKNOWN', diagnostics, detail? }`. A fact that cannot be observed is UNKNOWN, never PASS. An unreachable service throws `Unreachable`.
- GitHub App: `checkGitHubApp`, `appIdentity`, `createReleaseTag` (the caller passes `declarations`; HOSTS ships none).
- Self test: `verifySelf`.
- Host: `observeHost`, `hostFacts`, `runCommand`.
- Files and paths: `resolveWorkspacePath`, `pathKind`, `sameTree`, `placeTree`, `readText` (empty text when the file is absent), `appendLineOnce`, `withLock`, `relativeLink`, `ensureDirectory`, `realPath`, `packageResource`. A named failure is a `HostsError` with a `code`.
- Programs: `runArgv(program, args, {cwd, env, input})` (no shell; stdout and stderr as bytes; a missing program is `started: false`), `runNode(script, args, opts)`, `npmEntry()`.
- Temporary folders, move, links, inspection: `systemTempDir`, `makeTempDir(prefix)`, `removeTree(path)` (forced; Windows retry), `moveEntry(from, to)`, `makeLink(kind, target, path)` (`hard`, `symbolic`, `junction`), `inspectPath(path)` (the entry itself, never a link's target; `realPath` resolves).
- Git reads: `gitResolve(repo, revision)`, `gitTagsAt(repo, revision)`, `gitExport(repo, revision, file, {prefix})` (committed tree as a gzip tarball). Reads only; a missing git, repository or revision is UNKNOWN with a `GitUnavailable` in `detail`.
- Archives: `listArchive(file)`, `extractArchive(file, emptyFolder)` (gzip tarballs; refuses `..`, absolute paths, links and special entries, and then writes nothing).

```js
import { pathKind, readText, appendLineOnce } from '@kaihacksai/kaal-hosts';

if (pathKind('.gitignore') === 'file' && !readText('.gitignore').includes('dist')) appendLineOnce('.gitignore', 'dist');
```
