# ACT - HOSTS CHG30: Node's test runner and the file functions GUIDES needs

This retrospective covers [CHG30](../../../../../../../packages/kaal-hosts/02-changes/CHG30/plan.md): PLAN [#5274](https://github.com/Kai-Hacks-AI/KAAL/pull/5274) and DO [#5275](https://github.com/Kai-Hacks-AI/KAAL/pull/5275), merged as `81cbf521`. It was raised from [#5272](https://github.com/Kai-Hacks-AI/KAAL/issues/5272): on Windows, GUIDES passed a reporter as a bare `C:\` path to `node --test`, Node's module loader read `c:` as a URL scheme, and `verify skill` always ended in ERROR. The public library now has `runNodeTests(files, options)` (REQ16), which gives a reporter by name or by module path and turns a path into a `file:` URL itself, and `readBytes`, `listEntries`, `joinPath`, `parentPath`, `absolutePath` and `writeText` (REQ10 items 12 to 15). TC103 and TC104 (Change Test Cases) and TC105 and TC106 (shipped, label os) are GREEN; in the final DO run (50619783037) the `verify OS` rows on Linux, macOS and Windows each gave PASS with 82 passed, 0 failed, 0 did not run. It was raised for GUIDES CHG30 BLK1, so that GUIDES does no OS work of its own.

## Liked

- Kai's rule held again: the OS work moves down into HOSTS, and GUIDES will import none of `node:fs`, `node:path`, `node:os`, `node:child_process` or `node:url`.
- The Cases were run against a throwaway implementation before the PLAN, so they were RED for the missing functions and not for a fault of their own.
- The CPO's review found a real defect: `writeText` staged to a fixed `<path>.<pid>.stage` and removed that path whatever it held. The DO now stages through one helper that creates its staging file exclusively under a random name and removes only a file it created, and `appendLineOnce`, which had the same pattern, uses it too. A regression in TC104 and TC106 fails on the old code and passes on the new.

## Learned

- A nested `node --test` reports nothing unless `NODE_TEST_CONTEXT` is removed from its environment; `runNodeTests` removes it.
- A hook that marks every run unsuccessful, as TC57's `NODE_OPTIONS` hook did, also reaches the test runs a Case starts itself. The hook now acts only on the self-test runner, outside a nested test context.
- Hosts that fold case make `A.txt` and `a.txt` one file, so test fixtures that must be two files need names that differ in more than case.

## Lacked

- GUIDES cannot use any of this until a HOSTS version carrying CHG30 resolves from npmjs; GUIDES CHG30 BLK1 stays blocked.
- TC106 originally named its fixtures `A.txt` and `a.txt`, which are one file on a host that folds case; the fixtures now use `Z.txt` and `a.txt`. This was a constraint on naming test fixtures, not a defect in how HOSTS handles files: HOSTS leaves case to the host, and CHG30 does not change that.

## Longed For

- The GUIDES CHG30 DO on these functions, once a published HOSTS version carries them, so `verify skill` gives a verdict on Windows.

## Closed

The Change is closed on main by its DO. The rc.1 artifact is unchanged, and the RH3 pin is still empty. The proposed RH3 source candidate, `3d73dda3` (#5141), contains neither CHG29 nor CHG30, so an RH3 run at that candidate would not evaluate them. This ACT grants no release authorization: no source commit, tag, staging, WIRE, evaluation run or publication is given, and rc.2 stays on HOLD. GUIDES CHG30 BLK1 stays blocked.
