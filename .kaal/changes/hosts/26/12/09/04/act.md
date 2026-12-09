# ACT - HOSTS CHG21: HOSTS offers the Git reads PACKAGES needs

This retrospective covers [CHG21](../../../../../../../packages/kaal-hosts/02-changes/CHG21/plan.md): PLAN [#4489](https://github.com/Kai-Hacks-AI/KAAL/pull/4489) and DO [#4559](https://github.com/Kai-Hacks-AI/KAAL/pull/4559). HOSTS resolves a revision to its commit, lists the tags that point at it, and exports a revision's committed tree as a gzip tarball, reads only. A missing git, repository or revision is UNKNOWN with a reason in a `GitUnavailable`. TC75 to TC77 turned GREEN; TC85 builds a repository and proves REQ17 on three operating systems.

## Liked

- The export holds committed content only, honours `export-ignore` and a prefix, and round-trips through the archive functions of CHG20.
- A revision that begins with `-` is refused so git cannot read it as an option.

## Learned

- `git rev-parse --quiet` exits 1 with no message for an unknown revision, which first read as a generic failure; the reasons are now told apart by a second read of the repository.

## Lacked

- No Case reaches a remote; fetch, clone and any tag creation stay with `createReleaseTag` and the callers.

## Longed For

- PACKAGES' release identity check running on these reads instead of its own git calls.

## Closed

The Change is closed on main by its DO. This ACT grants no release authorization: no version, tag, staging or publication is given here.
