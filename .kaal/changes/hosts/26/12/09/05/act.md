# ACT - HOSTS CHG22: HOSTS tells where an installed package ships a file

This retrospective covers [CHG22](../../../../../../../packages/kaal-hosts/02-changes/CHG22/plan.md): PLAN [#4494](https://github.com/Kai-Hacks-AI/KAAL/pull/4494) (with amendment 1 on containment) and DO [#4524](https://github.com/Kai-Hacks-AI/KAAL/pull/4524). `installedPackagePath` finds an installed package the way Node does, follows a link to the package, and returns the file only when its real path lies inside the resolved package root, compared by path parts. TC79 and TC81 prove it. This answers BOOTS BLK2.

## Liked

- The containment rule is by path parts, so `pkg-evil` is not inside `pkg` and a file named `..metadata` is allowed.

## Learned

- The CPO found a dangling link in an intermediate part and the `..metadata` name; the walk now checks each part, with the Case extended first.
- A push of an editorial change to an approved PR dismissed the approval; it was reported once and re-approved.

## Lacked

- Only directory links are tested, so no operating system needs a privilege; file symbolic links are not exercised.

## Longed For

- BOOTS adopting the function and dropping its own resolution.

## Closed

The Change is closed on main by its DO. This ACT grants no release authorization: no version, tag, staging or publication is given here.
