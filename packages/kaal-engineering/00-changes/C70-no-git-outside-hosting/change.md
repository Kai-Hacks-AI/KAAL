# C70 change

## What is built (in the DO)

`engineering/placement/git-boundary/judge.mjs`, pure: `judgeGitBoundary({ files, allowed, previous, exceptions })`. `files` is `{ path, text }` for every source outside `packages/kaal-hosting` (not a Case, not a fixture, not a helper, not prose); the caller reads them (through Hosting).

- A file whose text runs `git` itself (`spawnSync`, `spawn`, `execSync`, `execFileSync`, `execFile` or `exec` with `git` as the program) and is not on `allowed` fails.
- A name on `allowed` whose file no longer runs `git`, or no longer exists, fails as a stale allowance: the list only shrinks.
- A name on `allowed` that is not on `previous` and not in `exceptions` fails. A PLAN cannot grow the list; only an explicit Owner exception can, established independently (CPO, 30 Nov, same rule as C69).
- An unreadable file, or an unreadable `previous`, is UNKNOWN.

## The list today (14 files, by owner)

- Engineering (5): `engineering/change-isolation/check.mjs`, `engineering/change-isolation/attest.mjs`, `engineering/github/lineage.ts`, `packages/kaal-engineering/skills/kaal-engineering/scripts/check-layout.mjs` (engineering/C71 to C74), and `engineering/guard/external/deliver.mjs`, which Guard's external delivery owns and Guard resolves.
- Release (5): `engineering/release-management/05-src/` `adapter/run-verify-adapter.mjs`, `change-isolation/lib/report.mjs`, `history/verify-history.mjs`, `lineage/lib/answer.mjs`, `triggers/verify-triggers.mjs`.
- Guard (3): `packages/kaal-guard/lib/git.mjs`, `lib/state.mjs`, `lib/trusted.mjs`.
- Controls (1): `packages/kaal-controls/skills/kaal-controls/scripts/registry.mjs`.

Test files, fixtures and helpers build their own throwaway repositories with `git`; they are not sources and are not scanned. The exact list is re-read at the DO.

## One new Case

T2026 (F268), RED in this PLAN (`.red.mjs`): the judge passes a source without `git`, passes a listed source, fails a new one, fails a stale allowance, fails growth of the list without an Owner exception and is UNKNOWN on an unreadable file.

## Not here

No source is moved here (each owner's own Change does it), no WIRE, workflow, ruleset or flag, and the control is a source judge: wiring it into a lane is a later step with its own go.
