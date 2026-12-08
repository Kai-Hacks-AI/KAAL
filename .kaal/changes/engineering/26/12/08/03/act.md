# ACT - Engineering CHG19: the GUIDES workflow places the verified SHARES tarball as it is

This retrospective covers [CHG19](../../../../../../../engineering/.kaal/02-changes/CHG19/plan.md): PLAN [#4359](https://github.com/Kai-Hacks-AI/KAAL/pull/4359), DO [#4361](https://github.com/Kai-Hacks-AI/KAAL/pull/4361) (superseded in design), PLAN amendment 2 [#4363](https://github.com/Kai-Hacks-AI/KAAL/pull/4363) and the corrective DO [#4364](https://github.com/Kai-Hacks-AI/KAAL/pull/4364). The source `engineering/.kaal/wiring/workflows/kaal-guides.yml` places the verified SHARES tarball exactly as Pack made it: a held `dist/` is the package `dist`, otherwise the extracted tarball root is. Nothing placed is deleted, renamed or edited.

## Liked

Both supplier layouts were run locally on the Linux job's steps (Pick, Pack with `--tool-tarball`, extract, place, `kaal-tests verify packages/kaal-shares`):

| Layout | Source | Result |
|---|---|---|
| tarball without `dist/` (Skill at root) | SHARES CHG4 head of #4358 (`e6f3c8b9`) | 46 GREEN, complete, 0 RED, 0 UNKNOWN |
| tarball with `dist/` | SHARES on main | 18 GREEN, 7 RED, complete, 0 UNKNOWN |

On the first layout the four self-check Cases SC1 to SC4 (`7c1a3e55`, `5e9d2c14`, `0a3f8b62`, `b4c7e813`) all executed and are GREEN. `kaal-shares verify self`, run on the untouched extracted tarball, is PASS with those same four Cases GREEN and complete. TC34, TC37 and TC38 are GREEN.

## Learned

- Placing `skills/` beside the sources made the compiled twin of each self-check Case a second file with the same guid; TESTS then reports the four Cases UNKNOWN and not-run and the report is incomplete (42 GREEN, 4 UNKNOWN). That, not the Cases, was what left the GUIDES CHG3 block UNKNOWN.
- The first DO removed the twins from the placed copy. That altered the artifact: TC319 (REQ18, `verify self` on a copy of the placed Skill) became RED because of the wiring. TESTS skips `dist` and the Cases already read the built package from the package folder or its `dist`, so placing the whole tarball as `dist` avoids the duplicate with no deletion. The PLAN was amended once for this.
- The two RED Cases of the first DO were TC310 (REQ9 rehearsal recorded, SHARES CHG2; an open requirement Case that needs a rehearsal run) and TC319 (above, caused by the removal). With the corrective DO both are GREEN on the first layout.
- The 7 RED on the second layout are all SHARES Cases of its own open work on main: REQ8, REQ9, GAP9, GAP10 (CHG2) and REQ10, BLK1, GAP11 (CHG3), Skill and eval Cases that SHARES CHG4 delivers. They are not caused by the workflow, and none is waived: the observer report carries them as RED.
- The workflow takes SHARES from the pull request's **base** commit. For the joint #4358 the base is main, so its CI run sees main's tarball (the `dist` layout) while the head SHARES Cases are judged: the SHARES observation there reflects the old artifact. The first layout is reproduced locally from the head, not by CI, until SHARES CHG4 is on main.

## Lacked

- The installing WIRE (separate Owner GO) has not been done, so `.github/workflows/kaal-guides.yml` on main is still the CHG17 version, which places only `dist/`.
- No CI run of the corrected workflow yet; the evidence above is local.
- Windows and macOS are not covered.

## Longed For

Decide, with SHARES and GUIDES, how a pull request that changes SHARES itself should be judged: the head SHARES built by Pick and Pack, not the base's. That is a Change of its own and not part of this one.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset or required check was changed.
