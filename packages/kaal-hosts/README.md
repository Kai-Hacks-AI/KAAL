# @kaihacksai/kaal-hosts

KAAL HOSTS abstracts the operating system, Git and GitHub. It is a library: there is no command and no dependency on another KAAL package.

Every function behaves the same on Linux, Windows and macOS. What differs between hosts is decided here and never by the caller.

- Results: `{ outcome: 'PASS' | 'FAIL' | 'UNKNOWN', diagnostics, detail? }`. A fact that cannot be observed is UNKNOWN, never PASS. An unreachable service throws `Unreachable`.
- GitHub App: `checkGitHubApp`, `appIdentity`, `createReleaseTag` (the caller passes `declarations`; HOSTS ships none).
- Destination: `readDestination`, `retrieveDestination`.
- Host: `observeHost`, `hostFacts`, `runCommand`.
- Files and paths: `resolveWorkspacePath`, `pathKind`, `sameTree`, `placeTree`, `readText` (empty text when the file is absent), `appendLineOnce`, `withLock`, `relativeLink`, `ensureDirectory`, `realPath`, `packageResource`. A named failure is a `HostsError` with a `code`.

```js
import { pathKind, readText, appendLineOnce } from '@kaihacksai/kaal-hosts';

if (pathKind('.gitignore') === 'file' && !readText('.gitignore').includes('dist')) appendLineOnce('.gitignore', 'dist');
```
