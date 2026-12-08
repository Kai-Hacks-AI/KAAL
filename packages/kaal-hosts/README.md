# @kaihacksai/kaal-hosts

KAAL HOSTS abstracts the operating system, Git and GitHub. It is a library with one command, `kaal-hosts verify self`, which runs the Cases the package ships against the installed copy. The installed self test covers operating-system compatibility only: it runs the Cases that touch the operating system (TC14 commands, TC17 host facts, TC42 files and paths). It does not verify GitHub (those Cases need a fake or a real App and are the repository's, not the package's) and it does not verify the repository (requirements, changes, release blocks). A pass says HOSTS works on this machine, nothing more (exit 0 pass, 1 fail, 2 UNKNOWN, 3 wrong invocation; `kaal-hosts help`). It has no dependency on another KAAL package.

Every function behaves the same on Linux, Windows and macOS. What differs between hosts is decided here and never by the caller.

- Results: `{ outcome: 'PASS' | 'FAIL' | 'UNKNOWN', diagnostics, detail? }`. A fact that cannot be observed is UNKNOWN, never PASS. An unreachable service throws `Unreachable`.
- GitHub App: `checkGitHubApp`, `appIdentity`, `createReleaseTag` (the caller passes `declarations`; HOSTS ships none).
- Self test: `verifySelf`.
- Host: `observeHost`, `hostFacts`, `runCommand`.
- Files and paths: `resolveWorkspacePath`, `pathKind`, `sameTree`, `placeTree`, `readText` (empty text when the file is absent), `appendLineOnce`, `withLock`, `relativeLink`, `ensureDirectory`, `realPath`, `packageResource`. A named failure is a `HostsError` with a `code`.

```js
import { pathKind, readText, appendLineOnce } from '@kaihacksai/kaal-hosts';

if (pathKind('.gitignore') === 'file' && !readText('.gitignore').includes('dist')) appendLineOnce('.gitignore', 'dist');
```
