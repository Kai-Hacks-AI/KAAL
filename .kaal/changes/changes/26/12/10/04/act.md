# ACT - kaal-changes: the rest of the structure, a command for the listing and the indexes of the package

This retrospective covers [CHANGES CHG9](../../../../../../../packages/kaal-changes/02-changes/CHG9/plan.md): the PLAN [#4749](https://github.com/Kai-Hacks-AI/KAAL/pull/4749) and the DO [#4759](https://github.com/Kai-Hacks-AI/KAAL/pull/4759). It follows Kai's ruling of 12-10: a minimum base, the package structure, and an object list every consumer can read.

## Liked

The command stays an observation. `kaal-changes list` prints the listing as one SHARES result with no outcome of its own: an empty list is a successful, empty observation (exit 0), and only a wrong invocation or a location that cannot be read is ERROR (exit 3). The CPO sharpened that edge in two rounds on #4759, and both are now Test Cases: a regular file is not a package, and an unreadable directory or a failed enumeration is ERROR and never an empty list. The readiness record at `14-operations/release-readiness.md` points at where status is derived and declares none.

## Learned

- A check on the location is not a check on readability. `existsSync` and then `isDirectory` told the type, not whether the folder could be read; the failure sat inside the library walk. Wrap the read, not only the path.
- A container that runs as root cannot show a permission failure with `chmod`. The regression covers a failed enumeration everywhere and the `chmod` case for non-root users; the unreadable directory was also run by hand as a non-root user.
- Narrow additions inside an existing Test Case file do not change what it verifies, but say so on the PR: the CPO can still ask for an amendment.

## Lacked

SHARES has no result kind for a pure observation. `list` uses a completed `judgement` with a conclusion that only counts what was listed. This is recorded as SHARES product debt in `14-operations/release-readiness.md` and is no blocker of this Change; `list` moves to the observation kind when SHARES defines it. No sweep of old ids (C1 to C3 keep theirs until next touched).

## Longed For

Promote CHG9 so a consumer can read the listing from `main`. The standard of Kai for every capability, `list [<kind>]`, is planned as [CHG11](../../../../../../../packages/kaal-changes/02-changes/CHG11/plan.md): the kinds `change` and `gap`, a kind stated in frontmatter, and the package moved to `--package`. Its DO amends REQ16, TC20 and the command component, which name the old usage.

## Closed

The Change is closed on its collector `kaal/engineering/kaal-changes-structure-plan`. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
