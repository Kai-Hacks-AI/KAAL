# C317 change

## From

A consumer that must judge the commits of a branch (their order, their parents, what each changed) cannot read them through Hosting. It either starts Git itself, which Hosting's boundary forbids, or answers UNKNOWN.

## To

One local-Git read. (hosting/C317)

1. **hosting/F135** [hosting/I22]: **`readCommitRange(root, base, head, options?)`** returns the commits reachable from `head` and not from `base` (Git's `base..head`), **oldest first, in topological order** (a parent precedes its child; ties by commit time then id so the order is the same every run). Each commit is a frozen fact `{ commit, parents, changes }`: `commit` the full id; `parents` the full ids of its parents in Git's order (empty for a root commit); `changes` the paths the commit changed **against its first parent** (against the empty tree for a root commit), each `{ status, path }` with `status` one of `A` (added), `M` (modified), `D` (deleted), `R` (renamed, with `from` the source path) or `T` (type change: the path stayed and what it is changed, for example a file that became a symbolic link). A type change is an observable fact and is kept as `T`, never translated to `M` and never a reason to refuse the range; Hosting supplies facts and the consumer interprets them, paths `/`-separated and repository-relative, sorted by path. Renames are detected with Git's default similarity (`-M`); copies are not detected (a copy is an addition). An empty range is an empty list, a fact. `options.limit` (default 1000) bounds the number of commits.
2. **hosting/F136** [hosting/I22]: **A range that cannot be read is never a partial answer.** `base` or `head` naming no commit is `REVISION_NOT_FOUND`; a repository or Git that cannot be read, **a shallow or partial repository that lacks a commit or parent the range needs**, or a path Git reports with a status Hosting does not name (copy `C` is not asked for and cannot appear; an unmerged `U` cannot be in a commit) is `REVISION_UNREADABLE` with the cause; a range longer than `limit` is `REVISION_RANGE_TOO_LARGE` naming the limit, never a truncated list. A ref is data, passed after `--end-of-options`, never an option; a ref that starts with `-` or holds a control character is refused as `REVISION_NOT_FOUND`. The caller treats any refusal as UNKNOWN; Hosting never reports a range it could not read in full.
3. **hosting/A60** [hosting/F135, hosting/F136]: `revision.ts` holds `readCommitRange`, exported from the package with its types; Git is read by a fixed small number of starts however many commits the range holds (one `rev-list --parents` and one `diff-tree` over the listed commits), through `startPlan` and the existing `git` start, read-only: no checkout, no fetch, no write, nothing of a commit is run. `HostingError` gains the code `REVISION_RANGE_TOO_LARGE`.
4. **Cases.**
   - hosting/T2191: a linear range returns its commits oldest first with parents; A, M, D, R (with `from`) and T (a file that became a symbolic link, made with `git update-index --cacheinfo`, so it needs no symlink support from the host) against the first parent, sorted; a root commit's changes are all additions; an empty range is an empty list.
   - hosting/T2192: a merge commit lists both parents and its changes against the first parent only; the order is topological and the same on a second run.
   - hosting/T2193: refusals: a ref that names no commit or a blob is `REVISION_NOT_FOUND`; an option-like ref is data; a shallow clone whose history the range needs is `REVISION_UNREADABLE`, never a shorter list; a range over `limit` is `REVISION_RANGE_TOO_LARGE`.
   - hosting/T2194 (outer Case, `04-test/engineering-check/plan/`: it reads the source): `readCommitRange` starts only `rev-list` and `diff-tree` (no `checkout`, `fetch`, `reset`, `clean`, `config`, `gc` or `update-ref`), every ref goes after `--end-of-options`, and the number of Git starts does not grow with the number of commits (checked on a 3-commit and a 40-commit range).
5. **Order of the Changes.** Independent of the other open Hosting Changes except that its DO adds test files, so it needs the os-need headers (hosting/C293) on `main`; the DO waits until Engineering's header DO and C293 are promoted. Engineering's adapter adopts after this Change is on `main`.

## Because

The commit list is the one Git fact Engineering's step control needs and Hosting cannot yet give. Keeping it in Hosting keeps Git behind one boundary, and refusing a partial range keeps UNKNOWN from becoming a clean verdict.

## FAR (because of Features we have to Accept Regression)

1. Regression: none. A new function and one new error code; no existing Case changes.
2. Accept list: none.
3. Feature Cases, RED today: T2191 to T2194 fail on `main` (`readCommitRange` does not exist). Drafts in this folder.

## Not in this Change

A GitHub-side (grant, REST) commit list, copy detection, commit messages, authors, dates beyond ordering, file contents, a bundle of other branch facts, the mechanics Release's #3665 asks of Hosting (planned separately and possibly together once #3665 is approved), Engineering's adapter, and a promotion.

## Questions

1. Resolved on the CPO's review (#3710): a type change is kept as the fact `T`, not translated to `M` and not refused. Hosting supplies facts, Engineering interprets.
2. A GitHub-side (REST) equivalent is not proposed; it comes only on a consumer's demonstrated need.
3. **Delivery (answered by Engineering, 2 December).** A release candidate is not enough: the C51 adapter imports Hosting as a workspace package, not from npm, so its DO's CI resolves whatever Hosting has in that tree. For development Engineering only needs this collector merged into its DO's collector. Its DO's own promotion must come after this read is on `main`, so this Change is ordered ahead of the C51 DO.
