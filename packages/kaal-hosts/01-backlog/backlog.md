# Backlog

Held items. None is a Change until the Owner says so. Each line is one idea harvested from the first attempt, legacy `kaal-hosting` (Oct to Dec 2026, `legacy/packages/kaal-hosting`), with the place where it lived. The reasoning is in [RT1](../20-learnings/retros/RT1-harvest-of-kaal-hosting.md). Nothing is deleted by the harvest; retiring the legacy package is a separate step that needs its own go.

Every item stays inside the HOSTS boundary (Owner 12-08): generic machinery, no Publisher, no release rule, no workflow. Where legacy mixed a consumer's meaning into the machinery, the item says what stays out.

## Way of working

- **W1 Keep HOSTS generic; the consumer brings the meaning.** Legacy grew `APP_ROLES` (approver, dispatcher), auto-merge "as the Dispatcher", a pull request type policy and templates inside the library. Each is a consumer's decision. Source: legacy F117, F129, `C113`, `C117`, `C174`; Kai 12-08 08:16.
- **W2 A fact is HOSTS' only if HOSTS made it.** Facts a read returns are frozen and tagged (`factOrigin`), so a copy cannot pass as an observation. Same idea as CHG26: the verifier sees the exact bundle HOSTS read. Source: legacy F106, F107.
- **W3 Unknown is never none.** An unreadable list is `{ unknown, reason }`, never an empty list or zero; a refusal moves to the next route, a failure in transit is its own outcome. HOSTS already answers PASS/FAIL/UNKNOWN; keep it for every new read. Source: legacy F86, F87.
- **W4 A write does not retry.** A repeated POST can create a second check run or a second review; report the status and headers and let the caller decide. Applies to any write HOSTS adds. Source: legacy F112, F114.
- **W5 Rollback on observed failure, said exactly.** Apply all or none for failures HOSTS observes; a failed rollback is its own code (`UNRESTORED`) and never loses a displaced file. Promise nothing about crashes. Source: legacy I2, F6, F11, F12, `limitations`.
- **W6 No secret handling in the adapter.** The module imports no `fs`, `http` or environment; the caller passes the key and the transport, HOSTS holds the token privately. Source: legacy F102, F103; kept in REQ4.
- **W7 Fake the environment, not the behaviour.** Legacy fixtures that hand the library fake transports (`fetch`, `gh`) and real files proved more than structure. Same as the TESTS W1. Source: legacy `C210` to `C214`.
- **W8 Do not build a code-shape scanner for a rule a list can state.** Ten defects (D5 to D14) in one family came from one scanner trying to see "platform logic" in source. The declared list and the standard Test (CHG24, `findMachinery`) say the same thing without parsing. Source: `06-defects/`.
- **W9 Runtime dependencies are inherited by every consumer.** Observed: seven open Dependabot alerts trace to legacy (`cross-spawn` and one `minimatch`), and the published legacy 0.0.1 showed a download peak of about 200,000 and was deprecated by Kai on 12-10. Hypothesis, not confirmed: automated probing of packages that pin vulnerable dependencies. HOSTS keeps zero runtime dependencies; Sigstore stays a dev dependency (CHG26). See the retro.

## Ideas that may become part of HOSTS later (not decided)

Each needs its own PLAN, red Test Cases and three-OS proof. "Today" is `kaal-hosts` on main.

- **L1 `reconcile`: guarded multi-file change of an existing directory.** Write, replace, remove with an expectation per path (a digest or `absent`), stale paths refused before anything is touched, links refused, rollback on observed failure, `expect` for files only relied on. Today: `placeTree` and `withLock`, no per-file guarded change. Source: legacy I1 to I4, F1 to F14.
- **L2 Read helpers.** `read(dir)` (every file, exact bytes, portable names), `readFile`, `list(dir, { skip, links })` including empty directories, `kind`, `within` by canonical path, `digest(bytes)`. Today: `readText`, `pathKind`, `realPath`, `sameTree`. Several are PACKAGES' recorded needs. Source: legacy F45 to F48, F63, F72, F90.
- **L3 Portable-name refusal.** A path that some supported host cannot hold faithfully is refused on all of them before anything is written. Source: legacy F53.
- **L4 Read a revision's files.** `readRevision(root, ref, { under })` with a fixed number of Git starts and a distinct "no such revision". Today: `gitExport`, `gitResolve`, `gitTagsAt`. Source: legacy F80 to F83.
- **L5 GitHub reads and writes as a granted actor.** `listBranches`, `compareRevisions`, `listPullRequests`, `readRef`, `listReviews`, `postCheckRun`, `postReview`, `readPullRequests` over several transports, with a grant that binds token, abilities, repository, transport and expiry. Today: App declaration, identity, token and `createReleaseTag` only. Each needs a named consumer first. Source: legacy F99 to F114, F85 to F89.
- **L6 Classify a platform failure.** `classifyPlatformFailure(answer, { asked, place })` gives `rate-limited`, `forbidden`, `not-found`, `network`, `setting`, `other`, what it rests on, and never states a setting it could not corroborate; a call counter keeps the budget GitHub last stated. Today: UNKNOWN with a diagnostic. Source: legacy F115, F116, `C210`, `C211`.
- **L7 Cheap process starts and a prepared fixture.** `executeSync`, start `npm`/`npx` without `cmd.exe`, `isolatedEnvironment(dir)`, `prepare(build)` that builds once and copies. Today: `runCommand`, `runArgv`, `runNode`, `npmEntry`. Saving stated by counts, never by the clock. Source: legacy F75 to F79, N11.
- **L8 Verification evidence in the package.** The delivered run names package, version, real install path, platform, Node and the digest of what ran; it compares the consumer's content before and after (intact consumer) and declares coverage per identifier. Today: `verify self` (REQ13). Candidates: intact consumer, declared coverage. Source: legacy F19 to F25, N4.
- **L9 Declared applicability per host with reasons.** A Test Case that does not apply on a host says why, from a host fact HOSTS established by trying (FIFO, socket), and the audit lists every exception for review. Today: REQ8 host facts and REQ12 target selection. Source: legacy F36 to F41.
- **L10 Operation selection table for agents.** One table: need, operation, boundary to keep (`operations.md`). A candidate for the rc.2 Skill reorganisation (CTO owns that design); not an authorized commitment. Source: legacy `05-src/skills/kaal-hosting/references/operations.md`.

## Left in the legacy package on purpose

Not carried over, because they belong to others or to a retired lane: the pull request template generator and raise (`C113`, a consumer's policy), the Approver and Dispatcher roles (`APP_ROLES`, Engineering), the Package Check lane and Test Plan shapes (retired with the legacy lane), and the boundary scan (`couplings`, `portability`, replaced by CHG24).
