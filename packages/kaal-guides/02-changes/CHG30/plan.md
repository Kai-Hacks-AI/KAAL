## Intent

Kai (2026-12-20), on #5272: "idea is to have guides use hosts and guides therefore is itself OS agnostic". #5272 reports that on Windows every `verify skill` is ERROR `VALIDATOR_UNAVAILABLE` and `verify self` fails two of its four Test Cases, because the rule suite's reporter is handed to Node as a bare absolute path. Rather than patching that one call, GUIDES stops doing operating-system work at all and takes it from HOSTS, as HOSTS REQ10 already asks of every package. CHG27 started this for one rule; this Change finishes it for everything GUIDES ships, and makes it checkable.

## Observed

- #5272 reproduced on Windows 11, Node 24.20.0 (2026-12-20), outside GUIDES: `node --test --test-reporter=C:\…\rep.mjs t.test.mjs` fails with `ERR_UNSUPPORTED_ESM_URL_SCHEME … Received protocol 'c:'`; the same reporter given as a `file:///` URL loads and reports. On Linux and macOS an absolute path is a valid specifier, so GUIDES' Linux-only CI cannot see it.
- The defect is on main (`kaal-guides.ts`, `checkRules`) and on this branch; no open Change touches it.
- Direct operating-system work in what GUIDES ships, on this branch:

| file | imports | what it does itself |
| --- | --- | --- |
| `scripts/kaal-guides.ts` | `node:child_process`, `node:fs`, `node:path`, `node:url` | runs the rule suite and the shipped Cases with `node --test`; reads and stats files; composes and resolves paths; finds its own folder from `import.meta.url` |
| `scripts/skill-rules.ts` | `node:child_process`, `node:fs`, `node:path` | runs `agentskills`; reads, lists and stats files; resolves real paths; splits a path on `path.sep` (the place rule) |
| `scripts/eval-rules.ts` | `node:fs`, `node:path` (and `node:crypto`) | reads text and bytes; lists and stats folders; composes paths; splits a run path on `/` (CHG27) |
| `cases/self.test.ts` | `node:child_process`, `node:fs`, `node:os`, `node:path` | makes a temporary folder, writes and copies fixtures, runs the command |

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-reporter-as-bare-path.md) | The reporter is passed to `--test-reporter` as a bare path; on Windows it never loads (#5272). | [REQ25](../../11-requirements/req25.md): the rule suite is run through HOSTS, which names the reporter module to Node correctly on every host. |
| [GAP2](gaps/GAP2-direct-os-work.md) | The shipped scripts and Cases import `node:fs`, `node:path`, `node:os`, `node:child_process` and `node:url`. | [REQ25](../../11-requirements/req25.md): they import none of them; files, paths, programs and own resources come from `@kaihacksai/kaal-hosts`. |
| [GAP3](gaps/GAP3-rule-suite-did-not-run.md) | A suite that did not run is reported as `VALIDATOR_UNAVAILABLE`, its error left on the inherited standard error. | [REQ26](../../11-requirements/req26.md): ERROR `RULES_DID_NOT_RUN`, carrying the error the host reported. |

## What the DO does (nothing starts before approval and BLK1)

1. Adds `@kaihacksai/kaal-hosts` at the exact published version BLK1 names to `dependencies` (if CHG27's DO has not already added it; the two DOs agree on one version).
2. GAP1: `checkRules` and `verifySelf` run Node's test runner through HOSTS (BLK1 item 1), with the reporter given as a module path or a built-in name; GUIDES builds no specifier and no argument list for `node --test` itself, and no longer removes `NODE_TEST_CONTEXT` itself (in `verifySelf` and `cases/self.test.ts`): that Node behaviour is HOSTS'. Its own files are found with `packageResource`.
3. GAP2: every other file, path and program call in the four files above goes through the HOSTS library: `runArgv` for `agentskills`, `readText` and BLK1's bytes for reading, `pathKind`/`inspectPath` for kinds, `listFiles` and BLK1's entries for listing, `realPath`, `relativePath` and `fileName` for the place and link rules (no `path.sep`, no `startsWith('..')`), BLK1's composition for joining, and HOSTS' temporary folders, `placeTree` and BLK1's text writing in `cases/self.test.ts`. `judgeRuns`' separator expressions are CHG27's and are left to it.
4. GAP3: a suite that ends without result lines, or that HOSTS reports as not started, is ERROR `RULES_DID_NOT_RUN` with the captured standard error (trimmed to its first lines) in the message. `VALIDATOR_UNAVAILABLE` stays for a suite that ran and reported a crash, as when the upstream validator returns no conformance result. `references/skill-validity.md` names the new code.
5. Cases:
   - **TC96** (verifies REQ25): reads the shipped sources (`13-source/skills/kaal-guides/scripts/*.ts`, `cases/*.ts`) and finds no import of `node:fs`, `node:path`, `node:os`, `node:child_process` or `node:url`, in any form (`import`, `import()`, `require`). RED today. It runs on Linux and is the guarantee that GUIDES stays host-neutral; the behaviour on each host is HOSTS' and is tested in HOSTS' own Windows and macOS rows.
   - **TC97** (verifies REQ26): a built copy of the scripts whose reporter module is missing gives ERROR `RULES_DID_NOT_RUN` whose message carries the loader's error, never `VALIDATOR_UNAVAILABLE` and never PASS. RED today.
   - The block Case of BLK1, as described there.
6. The shipped `verify self` (SELF1) is unchanged in what it asserts; it now runs the same code path on every host.

## Needs (stated, not solved here)

[BLK1](blocks/BLK1-hosts-os-functions.md): HOSTS supplies five functions its library lacks, and publishes them. The answering HOSTS Change is raised beside this PLAN. GUIDES' DO waits for it on main and on npmjs, because GUIDES resolves its dependencies from the registry (CHG15).

## Relation to other Changes

- **CHG27** (run paths, REQ23) stays as planned and owns `judgeRuns`. TC96 is RED until both DOs are in.
- **#5272** is closed by this Change's DO; its suggested one-line fix in GUIDES is deliberately not taken, because it would keep a platform decision in GUIDES.
- **Windows coverage.** No Windows row is added to GUIDES' workflow: with REQ25 true, a Windows behaviour of GUIDES is a HOSTS behaviour, verified by HOSTS. Whether GUIDES still wants a Windows consumer demonstration before rc.1 is the Owner's call at release readiness, not this Change's.

## Not this Change

No change to `node:crypto` use (the SRI digest is not operating-system work and is not a SHA-256; whether it moves to Foundation is a separate question). No change to the 11-requirements Cases that do not ship. No HOSTS code. No evaluation run, version bump, WIRE, tag or publication.
