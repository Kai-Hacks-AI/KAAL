---
id: RT1
guid: 7077d08c-9d73-46c0-9d45-2b7c6925de0d
status: observed
kind: retro
---

# RT1 - Harvest of the first attempt, legacy kaal-hosting

An observed learning, not a standard. It carries no requirement, Test Case or rule. It explains why the [backlog](../../01-backlog/backlog.md) holds what it holds, so the legacy package can be retired without losing the thinking. Read from `legacy/packages/kaal-hosting` (291 files, about 4,500 lines of source, 15 numbered Changes plus about 15 named ones, 10 Package Defects, identifiers up to F129).

## What happened

Legacy Hosting started as the host-facing layer (read, update, reconcile, execute on Linux, Windows and macOS) and the OS boundary for every other package. Over the next weeks it also took on a boundary scanner and portability audit, a Skill, a GitHub App adapter with reads, check runs and reviews, pull request templates and raising, a platform failure classifier and an API call counter. It was one package that was both the machinery and the judge of everyone else's code.

## Where kaal-hosts is different

- **Zero runtime dependencies.** Legacy carried `cross-spawn`, `graceful-fs`, `proper-lockfile`, `es-module-lexer` and `typescript` at runtime. kaal-hosts uses Node's built-ins only, and CHG26 keeps Sigstore a development dependency.
- **Generic, by Kai's rule.** HOSTS no longer knows the Publisher, an Approver or a release rule. Legacy had all three inside the library.
- **One abstraction per machine.** os, git, github, npmjs, archive, each with its own Test Cases and three-OS proof, instead of one package that decides.
- **Evidence from nothing but HOSTS.** `node --test` at the commit; no Observer, no consumer lane.

## What went wrong

1. **The scanner was a defect factory.** D5 to D14 are ten defects of one family (a platform guard the scanner did not see: early return, a guard in a try block, a throw, a multi-line conditional, a skip on a suite). Each was reported by a review bot, reproduced and fixed, and the next shape followed. Reading code shapes to find platform logic has no end; a declared list and one standard Test do not.
2. **Scope kept growing by consumer request.** Check runs, reviews, auto-merge and the pull request templates were each a good ask from one consumer, and together they made Hosting the Publisher's integration. Kai's 12-08 ruling removed that, and it should stay removed.
3. **The dependency tree carried the alerts.** The seven open Dependabot alerts (2 critical, 4 high, 1 low) are `cross-spawn` in `legacy/packages/kaal-hosting/package.json` and the root `package-lock.json` (it reaches the root as a workspace dependency) and one `minimatch`, low, in the root lock. kaal-hosts has no `cross-spawn` in its lock. The alerts should close when the legacy workspace leaves the root lock; the `minimatch` source was not traced here and needs a look after the delete.
4. **Pinned runtime dependencies are inherited by every consumer.** The published legacy `@kaihacksai/kaal-hosting@0.0.1` pinned exact runtime dependencies (`typescript` 5.9.3 as a runtime dependency, `cross-spawn` 7.0.6 with open advisories, `graceful-fs`, `es-module-lexer`, `proper-lockfile`). It then showed a download peak of about 200,000, which is far out of proportion for the package. Observed: the peak, the advisories on the pinned dependencies and Kai's deprecation. Hypothesis, not confirmed (Kai, 12-10): automated tools installing packages that pin known-vulnerable dependencies, to test exploit chains; the cause was not confirmed here, and the walk from the package to what it depended on is the way to check it. Kai deprecated that version on npmjs. The lesson stands without the cause: a package with no runtime dependencies has nothing to inherit and a smaller surface to probe, which is what kaal-hosts has and what CHG26 keeps (Sigstore stays a development dependency).
5. **Change count outran use.** About thirty Changes shipped features nothing consumed yet (compare the TESTS retro RT1). The backlog keeps each one as a candidate that waits for a named consumer.

## What was good

- **Honest outcomes.** Unknown is never none, a refused route is not a failed one, a rollback that fails is its own code, a write does not retry. These carry over unchanged (W3, W4, W5).
- **Facts HOSTS made itself.** Frozen, tagged facts that a copy cannot imitate. The CHG26 binding (the verifier sees the bundle HOSTS read) is the same idea.
- **The operation table** for agents (L10) is the best short guide Hosting had and is a candidate for the rc.2 Skill.
- **Guarded reconcile** (L1) is the one capability that PACKAGES and Engineering will want and kaal-hosts does not have.

## Applies now

- CHG24 `findMachinery` stays a list plus one standard Test; no scanner (W8).
- Any new HOSTS write keeps no-retry and says what it did not do (W4, W5).
- The operation table (L10) and the reading rules are candidates for the rc.2 Skill, whose design the CTO owns; nothing is committed here and the legacy documents are not carried over.
- Before the legacy package is deleted, a bundle of the branch history is enough; nothing in it needs to move first. Deletion needs its own go.
