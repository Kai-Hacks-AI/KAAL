# ACT - HOSTS CHG29: one portable way to cut a text path and list files

This retrospective covers [CHG29](../../../../../../../packages/kaal-hosts/02-changes/CHG29/plan.md): PLAN [#5213](https://github.com/Kai-Hacks-AI/KAAL/pull/5213) and DO [#5214](https://github.com/Kai-Hacks-AI/KAAL/pull/5214), merged as `4224dd21`. The public library now has `relativePath(root, path)`, `fileName(path)` and `listFiles(directory)` (REQ10 item 11): `/`, `\` and repeated separators are one separator, `.` is dropped and `..` is resolved, a path that ever left the root is `null` even if later parts lead back in, and a listing is sorted, slash-separated and refuses symbolic links, special entries and names with a `\`. TC101 (Change Test Case) and TC102 (shipped, label os) are GREEN. It was raised for GUIDES CHG27 BLK1 (#5211), so GUIDES drops its own split on `/`.

## Liked

- Kai's rule held: the path work sits at the bottom, in HOSTS, and GUIDES reimplements nothing.
- The CPO's reviews found two real gaps: a `..` that left the root and came back in was accepted, and the three-OS execution of TC102 had to be shown, not assumed.

## Learned

- A boundary has to be judged on the whole walk, not on the resolved result. Resolving `..` first made `/work/repo/../repo/x` look like a path below the root.
- Adding a shipped Test Case also changes two enumerations: TC57 lists the shipped Cases and `tsconfig.json` lists what is built. A shipped Case that is missing from the second is silently not shipped, which only the self-test count (122 to 125, os 70 to 73) showed.
- The evidence of a Case on three operating systems is the count in each row's job log: 73 passed, 0 did not run on Linux, macOS and Windows.

## Lacked

- A name with a `\` cannot be tested on Windows, where it cannot be created; TC102 makes that one step by what the host allowed, TC101 covers it on Linux.
- UNC and device paths are only read as parts; case-insensitive file names are not handled.

## Longed For

- GUIDES CHG27 DO on top of these functions, and any other package that splits a path by hand moving onto them.

## Closed

The Change is closed on main by its DO. The rc.1 artifact and the RH3 pin are unchanged: the pin names the source commit `3d73dda3`, which does not contain these functions, so they are not in the pinned evaluation. This ACT grants no release authorization: no source commit, tag, staging, WIRE, evaluation run or publication is given, and rc.2 stays on HOLD.
