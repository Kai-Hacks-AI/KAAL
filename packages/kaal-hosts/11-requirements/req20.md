---
id: REQ20
guid: 9d303fb8-523f-4b01-adb4-065485f1439d
serves: [hosts/I2]
---

# REQ20 - HOSTS ships the standard Test "machinery only through HOSTS", target agnostic

Operating system, Git, GitHub, npm and archive handling are reached through HOSTS and nowhere else. HOSTS owns what "machinery" is, so it ships the check; it names no subject and reads no list. The caller (Engineering, a package's own Test Cases) passes the folders.

- **`findMachinery(subject)` and `kaal-hosts verify standard <subject-folder>...`** read the JavaScript and TypeScript source (`.js`, `.mjs`, `.cjs`, `.ts`, `.mts`, `.cts`; not `node_modules` or `.git`, and no link is followed) of each folder and report every direct use of machinery with its folder, file, line and kind. Comments are not read as code, and neither is the content of a string.
- **Code, not documentation.** A module counts when it is named right after `from`, `import` or `require(`; a program counts when it is the first argument of `spawn`, `spawnSync`, `exec`, `execSync`, `execFile` or `execFileSync`; `process.platform` counts in code. A GitHub or npm registry address counts only when it is the first argument of a call that makes a request (`fetch`, `request`, `get`, `post`, `put`, `patch`, `head`, `axios`, `got`, `ky`). An address that is only stored, shown, logged or passed on is a mention, not use. Prose, help text and example code that mention an address, a module, a program or the platform are documentation and are never findings.
- **Kinds.** `os`: the modules `child_process`, `os`, `cluster` and `worker_threads`, and `process.platform`. `git`: a started program `git`, or a Git library (`simple-git`, `isomorphic-git`, `nodegit`, `dugite`). `github`: a started program `gh`, an Octokit library, or a GitHub address (`github.com`, `api.github.com`, `raw.githubusercontent.com`). `npm`: a started program `npm` or `npx`, an npm library (`pacote`, `libnpm*`, `npm-registry-fetch`, `@npmcli/*`), or the npm registry address. `tar`: a started program `tar` or `bsdtar`, or a tar library (`tar`, `tar-stream`, `tar-fs`).
- **Result.** Any finding is FAIL, and nothing that could not be read or classified hides it. With no finding, a folder that does not exist or is not a folder, a directory or entry inside it that cannot be read (named, and what was read elsewhere is kept), a folder with no source to scan, a file that is not readable as text, or a module loaded by a computed name (`require(name)`, `import(name)`) makes the result UNKNOWN with the place named. No finding and nothing unknown is PASS. The command prints the result, then one line per finding (kind, file, line), and exits 0 (PASS), 1 (FAIL), 2 (UNKNOWN) or 3 (invalid invocation: no folder, or an option).
- **Target agnostic.** The subject comes only from the arguments. HOSTS names no package, reads no `hosts.conf` or other list, has no exemption of its own, and runs nothing of the subject.
- **Limits, stated.** Detection reads source text. A regular expression literal that holds a quote character can misplace a comment boundary, and a program started through a variable is not seen (the `child_process` import is the finding), and a request to an address built from pieces or held in a variable is not seen (a mention is not use, so the address alone is no finding). What a finding means for the subject is the subject's and Engineering's.

Proven by TC98 on Linux, Windows and macOS: hostile and benign fixtures made by the Test Case, the command's exit codes, and the same answer for the same folder whatever the working directory holds.
