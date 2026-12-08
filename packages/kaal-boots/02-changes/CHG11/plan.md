# PLAN CHG11 - BOOTS adopts HOSTS for everything the host does

## Intent

BOOTS keeps no operating-system handling of its own: HOSTS abstracts the machine (Owner, 7 Dec), and BOOTS consumes it as an ordinary dependency, like SHARES. The Owner asked on 8 Dec to adopt the HOSTS rc.0 functions now, keep the existing installation behaviour, and list every behavioural difference before asking HOSTS for anything new.

## Current and target

`13-source/kaal.ts` does the host work itself: `workspacePath` (validation and symbolic-link refusal), `sameTree`, `deploy` (stage, copy, rename), `register` (rewrite of the instructions file), a lock directory, `realpath`, and relative links built with `relative` and `sep`. Target: the source imports no `node:fs`, `node:path`, `node:os`, `node:child_process` and no `node:url` (GAP1), and the manifest depends on `@kaihacksai/kaal-hosts` by the plain version npmjs serves, bundled the way SHARES is (GAP2). `init` and `install` behave as REQ1 to REQ10 state, with the differences below decided by the Owner.

## What HOSTS rc.0 replaces, function by function

| BOOTS today | HOSTS rc.0 |
| --- | --- |
| `workspacePath` (parts, links) | `resolveWorkspacePath` |
| `lstat` on a path | `pathKind` |
| `sameTree` | `sameTree` |
| `deploy` (mkdtemp, `cpSync` with filter, `renameSync`) | `placeTree` |
| `register` and the read of the current text | `readText`, `appendLineOnce` |
| lock directory beside the instructions | `withLock` |
| `relative(...).split(sep).join('/')` | `relativeLink` |
| `mkdirSync` of the instructions directory | `ensureDirectory` |
| `realpathSync(cwd)` | `realPath` |
| the CASE standard beside the command (`new URL('../case/', import.meta.url)`) | `packageResource` |

The classification stays in BOOTS: BOOTS maps what HOSTS reports onto the SHARES result (`INVALID_PATH` is misuse, `SYMLINK_REFUSED` is a refusal, anything else is an execution problem), exactly as today (REQ15).

## Behavioural differences, found by reading both sources and running HOSTS rc.0 from main

The Owner decided items 1 and 2 on 8 Dec; they are recorded below as decided. Nothing else needs a decision.

1. **Registration layout. Decided (Owner, 8 Dec): accept the HOSTS layout.** BOOTS puts a blank line between the existing text and its entry (`# T\n` becomes `# T\n\n- [...]\n`). `appendLineOnce` adds the entry directly after the last line (`# T\n- [...]\n`). Line ending (LF or CRLF), file mode and the atomic replace are the same, and a Markdown list renders the same either way. BOOTS asks HOSTS for nothing here. REQ14 (TC41) pins what both layouts share and is GREEN today.
2. **Path written to the result and to links. Decided (Owner, 8 Dec): `/` everywhere portable, Windows included.** `detail.path` is built with the platform separator today (`.agent skills\workspace-greeting\SKILL.md` on Windows). From the DO on, `detail.path` and every link BOOTS writes use `/`; HOSTS handles the native file-system differences. REQ9 says so, and TC1 and TC17 expect the `/` form (they are the same on Linux).
3. **Characters in a path part.** BOOTS refuses `<>:\%#?` and control characters. HOSTS refuses `<>:"|?*\` and control characters. So HOSTS adds `"`, `|` and `*` (legal in a Linux file name, never in a Windows one) and drops `%` and `#`. BOOTS keeps `%` and `#` as its own text check on the part, because they break the `<link>` BOOTS writes, not because of the host. The check is on a string, not on the operating system.
4. **The package's Skill lives under `node_modules`, and HOSTS refuses that on purpose. Decided (Owner, 8 Dec): this belongs to HOSTS rc.1 (PLAN #4494); BOOTS does not duplicate the abstraction.** BOOTS reads `<workspace>/node_modules/<package>/skills/<skill>`. `resolveWorkspacePath` refuses a `node_modules` part, because it is for what BOOTS writes. No rc.0 function resolves where an installed package ships a file. This is the one real gap. BLK2 keeps the need on this Change until HOSTS provides it. `packageResource` does not help, it works from the location of the running module, not of the consumer's workspace.
5. **Lock.** Today a directory `<instructions>.kaal-install-lock` made with `mkdir`; a second run fails with a raw `EEXIST` message (ERROR, exit 3). HOSTS holds an exclusive file `<path>.lock`; a second run gets `LOCK_HELD` and BOOTS reports the same class (ERROR, exit 3) with a clearer message. `withLock` is asynchronous, so the command's main flow becomes asynchronous. A lock left by a crash stays in both. The lock name is internal and no Case observes it.
6. **Skill entries that are not files or directories.** BOOTS finds out while copying; HOSTS checks the whole source before it writes (`UNSUPPORTED_ENTRY`). Both give ERROR, exit 3, and deploy nothing. Today nothing tests this; TC42 does.
7. **Failure leaves less behind.** BOOTS leaves the parent directories it created when a deploy fails. `placeTree` removes the empty ones it created. Only an improvement.
8. **`sameTree` against a missing source.** BOOTS throws, HOSTS answers false. BOOTS checks the source first (`Installed package ... does not ship Skill ...`, FAIL), so nothing changes.
9. **A file where a directory is expected.** BOOTS fails on the `lstat` (ERROR, exit 3); HOSTS reads the path as absent and the next write fails (ERROR, exit 3). Same class, different message.
10. **Staging names.** `.kaal-install-*` and `.kaal-link-*` become `.<name>-stage-*` and `<instructions>.<pid>.stage`. Both are removed afterwards; not observable.
11. **Windows rename and the copy filter, which the audit lists as rc.1 needs, are no loss here.** BOOTS has no Windows retry today and its copy filter only refuses non-file entries, which `placeTree` does. Nothing BOOTS does today is missing from rc.0 except item 4.

HOSTS gets one request from this PLAN: BLK2, already on its rc.1 PLAN. Everything else adopts rc.0 as it is.

## Test Cases

Requirement Cases (the What; GREEN today, they guard the behaviour through the change):

- TC41 (REQ14): registration keeps existing text byte for byte, adds one list item on its own line at the end in the file's line ending (LF, CRLF, with and without a final newline, a trailing blank line, an absent file), keeps the file mode, and is idempotent.
- TC42 (REQ15): a symbolic link in the deployment path is FAIL (`REFUSED`) and writes nothing; `..`, `.`, `node_modules` and `.git` parts are ERROR (`USAGE`); a Skill with a link inside is ERROR and is not deployed. Symbolic links are created in the Case, and a Windows host without the privilege is not asked for them.
- Amended: TC1 and TC17 expect `/` in `detail.path` (REQ9 reworded, item 2).

Change Cases (RED until the DO): TC43 (GAP1) scans the BOOTS source for host module imports; TC44 (GAP2) reads the manifest and lockfile for HOSTS as a bundled dependency by plain version, resolved from npmjs.

Block Cases (UNKNOWN until the supplier's evidence exists, never GREEN): TC45 (BLK1), TC46 (BLK2), reading the Observer report the consumer passes in.

## Scope

PLAN only. The DO replaces the host code in `13-source/kaal.ts`, adds the dependency, and builds the Cases' consumers with a HOSTS tarball (from the sibling HOSTS package, the way they already build with PACKAGES) because the ordinary dependency does not exist offline until HOSTS is published. It touches no command behaviour beyond the differences above, so TC1 to TC4, TC15 and TC17 to TC20 stay GREEN. The rehearsal (REQ11) is not repeated: the Skill's wording does not change, so its digest does not.

Not here, and why:

- SHARES stays bundled from its vendored tarball; moving it to npmjs is its own Change, after SHARES rc.0 is published.
- CHG10 (the command becomes a Skill script) is independent of this Change and proceeds on its own. It changes the same file, so whichever DO lands second needs a SYNC. Found while preparing this PLAN: PACKAGES on main (CHG19) places a bundled dependency inside the Skill (`skills/kaal-boots/node_modules/@kaihacksai/kaal-shares/`), while BOOTS' command is still `dist/kaal.js`, outside the Skill, so the packed BOOTS cannot find SHARES. Reproduced locally on main (TC1, TC17 and the new TC41, TC42 fail on it before any of this Change's code runs); the same Cases pass against PACKAGES as it was before CHG19. CHG10's DO fixes it. HOSTS will travel inside the Skill the same way SHARES does.
- C5 (registry, collector `kaal-boots-registry`) rewrites the same functions. It aligns after this Change is on main.
- No WIRE, no publication.

## Blocks

[blocks/](blocks/): BLK1 HOSTS rc.0 published on npmjs and confirmed there (the same fact as CHG9's BLK15, which stays as the release view), BLK2 the location of what an installed package ships (HOSTS rc.1). The DO starts when both are GREEN on main. A block is GREEN only on observed supplier evidence: that rc.0 is published and confirmed is one fact, and that an Observer report shows it is another. Until that evidence exists the block stays UNKNOWN, even if the Owner has published by hand. If rc.1 is what provides BLK2, the DO waits for rc.1; shipping BOOTS rc.0 with its own code instead would break CHG9's BLK15 and is the Owner's decision, not this PLAN's.

## Status: PLANNED (blocked)
