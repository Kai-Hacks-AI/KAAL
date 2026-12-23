# ACT - PACKAGES CHG39: Ship delivers only when the release tag stands for the authorized artifact and is protected

This retrospective covers [CHG39](../../../../../../../packages/kaal-packages/03-changes/CHG39/plan.md), which completes REQ34 as CHG35 and Engineering's CHG62 decided. All of it is CPO approved and squash-merged on the collector `kaal/engineering/kaal-packages-chg39`, which was created from `main` `21051909`:
- PLAN [#5311](https://github.com/Kai-Hacks-AI/KAAL/pull/5311) (`1be2816c`), with D1, D2 and D4 accepted, and D3 and D5 revised by amendment 1 ([#5312](https://github.com/Kai-Hacks-AI/KAAL/pull/5312));
- DO [#5315](https://github.com/Kai-Hacks-AI/KAAL/pull/5315) (`a7ead7cf`), with the review correction `635bef60`.

`main` has not moved since the collector was created.

## What was delivered

- **The release tag gate.** `releaseGate` in `release-gate.ts` is one exported function, and Ship calls it before it asks any destination. It requires:
  - the authorization to name the source commit M as a full commit id;
  - the tag `<name>@<version>` to resolve to M in the repository of record (`--remote`), read by `verify package tag`'s own function. A local clone is never authority;
  - M to be an ancestor of the delivering revision, `HEAD` of `--repository`;
  - the content at M to have the Pack receipt's identity, as bind establishes it;
  - Engineering's observation of the live tag ruleset (`--tag-protection`) to be one JSON object bound to that repository of record and that tag, and judged field by field.

  A contradiction is FAIL and missing or malformed evidence is UNKNOWN. FAIL takes precedence, and every reason is named. A git that cannot be started is UNKNOWN, not an ERROR.
- **The evidence boundary (D3).** The gate does not judge whether the package changed between M and the delivering revision, and its PASS report says so. Engineering's dispatch guard (CHG30, TC601) refuses that before anything is picked. A Change Case runs the guard's own block, cut from the workflow source.
- **A defect fixed on the way.** bind ran `git archive <tag>:<prefix>` inside the package folder. git limits such an archive to that folder a second time, so for a package at `packages/<name>`, the real layout, the export was empty and bind could never confirm. The shared helper `identityAt` now exports from the top of the work tree.
- **REQ34** gains the D2 paragraph: what is established before publication, the binding of the observation (D5), and the boundary (D3). It is verified by the new enduring Case **T25** (TC101). T25 runs the installed command for a package at the root and one inside a larger repository, bind included, and the git-unavailable path in process.
- **One shared fixture, `11-requirements/fixtures/release.ts`,** gives the 10 Case files that deliver a tagged release. `shipping-npmjs.md` and the usage text describe the gate.

## Test results

All runs were on Linux with Node 24.24.0. Each tree was run with one tool tarball built from that tree.

| Run | Collector before the DO (`1be2816c`) | After the DO (`a7ead7cf`) |
| --- | --- | --- |
| CHG39: TC98, TC99, TC100 | 0 of 15 pass (RED) | 15 of 15 pass |
| CHG35 TC85, the held gate's Change Case | 0 of 4 pass | 4 of 4 pass |
| T25 (TC101) | none | 4 of 4 pass |
| All PACKAGES Case files | 60 files, 208 tests: 189 pass, 19 fail (the 15 and the 4 above) | 61 files, 212 tests: **all pass** |
| Engineering, the 46 Case files that read `kaal-publishing.yml`, `packages-tool.sh` or `kaal-packages` | 347: 339 pass, 8 fail | 347: 339 pass, the same 8 fail |

The 8 Engineering failures were RED before this Change and are unchanged by it, test for test: CHG14 GAP1 (2), CHG17 GAP1 (1), CHG21 GAP1 (3), CHG46 GAP2 (1) and CHG51 GAP1 (1), as recorded in CHG76's ACT.

- **No refusal is masked.** A throwaway log of every refusal Ship and Confirm return, in order, was compared for the 10 updated Case files. It showed 70 refusals on `main` and on the DO, identical in order, outcome and message, and none of them is the gate's.
- **Regression detection is shown, not assumed.** Twelve mutations, applied one at a time, were each caught by T25 or the CHG39 Cases:
  - M1, the gate's call removed;
  - M2, the tag read from the local clone;
  - M3, the ancestry check removed;
  - M4, the identity at M removed;
  - M5, the stated outcome trusted alone;
  - M6, a rule dropped;
  - M7, bypass actors ignored;
  - M8, UNKNOWN before FAIL;
  - M9, an unreadable observation;
  - M10, the repository binding dropped;
  - M11, bind's export from inside the folder put back (caught by the enduring T25);
  - M12, a missing ruleset id accepted.
- **The review correction was shown RED first.** The new T25 test failed on `7cbae1d4` with `TypeError: Cannot read properties of undefined (reading 'trim')`, then passed.

## Liked

- **Reuse, not a second implementation.** The gate calls `verify package tag` and bind's helper. Fixing the helper's export fixed bind and the gate together.
- **The amendment made the boundary explicit.** The CPO's review of D3 stopped the gate claiming more than it establishes. The guard keeps its condition, and the gate says what it does not judge.
- **The masking check was a comparison, not an argument.** Logging every refusal in order on both sides answered "is a refusal now hidden?" with a diff.

## Learned

- **A Change Case can miss the real layout.** C10's bind Case put the package at the repository root, so bind never confirmed a package in `packages/<name>`. The first Case that used the real layout found it. T25 now covers both layouts.
- **Read a subprocess's result only after it ran.** `spawnSync` gives no output when the program cannot start, and `stdout.trim()` turned missing evidence into an ERROR. Every read of git's output must check `error` and `status` first.
- **Most of the verification time was setup.** Each test packed and installed PACKAGES, about 15 seconds. Building the tool tarball once per tree, as CI does with `KAAL_PACKAGES_TOOL_TARBALL`, cut a mutation round from about 7.5 to 2.7 minutes.
- **Branches under `plan/` take changes only through a pull request.** The PLAN amendment came as a PR into the PLAN branch.

## Lacked

- **The live workflow cannot stage yet.** Ship now needs `--repository`, `--remote` and `--tag-protection`, and answers UNKNOWN without them, which is fail-closed. The Engineering follow-on is a separate Change with its own WIRE. It will:
  - write the observation with `repository`;
  - check the stage job out with full history (it is depth 1 today);
  - pass the three options;
  - retire CHG28's second rulesets read.
- **A GUIDES delivery would be UNKNOWN (D4).** Its build needs its dependencies, which an export of M does not hold. HOSTS is checked: its exported identity equals its checkout's.
- **No live run,** by design.

## Longed For

The CPO's order continues with:
- the Engineering follow-on and its WIRE;
- the separate, narrow, offline controlled provenance demonstration;
- revisiting the rc.2 source pin, RH3 and the independent consumer demonstration;
- the consumer requests #5313 and #5314, after CHG39.

#5293 stays separate, before the trust refresh due 2027-02-12.

## Closed

CHG39 is closed on its collector. No promotion was done or authorized: it waits for the CPO's review. No tag, candidate selection, staging or publication, and no WIRE, ruleset or permission change. The HOSTS rc.2 HOLD and GUIDES CHG30 BLK1 are unchanged.
