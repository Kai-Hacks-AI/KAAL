# ACT - Ship and Confirm through HOSTS npmjs, with a durable Ship receipt (CHG28)

This retrospective covers the PLAN [#4557](https://github.com/Kai-Hacks-AI/KAAL/pull/4557) with amendments [#4604](https://github.com/Kai-Hacks-AI/KAAL/pull/4604) (TC58), [#4606](https://github.com/Kai-Hacks-AI/KAAL/pull/4606) (which receipt Confirm consumes) and [#4608](https://github.com/Kai-Hacks-AI/KAAL/pull/4608) (a first publication made by hand), the SYNC [#4601](https://github.com/Kai-Hacks-AI/KAAL/pull/4601) and the DO [#4605](https://github.com/Kai-Hacks-AI/KAAL/pull/4605), on the collector `kaal/engineering/kaal-packages-chg28`.

## Liked

The Change did what it set out to do and nothing was staged or published to build it. Ship stages exactly the packed tarball through HOSTS and writes the immutable Ship receipt as soon as npm answers, a refusal included, with its own sha512 because npm's log masks the integrity. Confirm reads npmjs through HOSTS, compares the artifact and the identities with the authorization, and keeps the chain from authorization through Ship to publication apart from a Pack receipt. The whole of it ran on a loopback registry and an npm double, and then, read only, against the real registry: the formal Confirm of the already published `@kaihacksai/kaal-shares@0.0.1-rc.0` (`/mnt/project-files/packages/chg28/confirm-shares-rc0/`). The HOSTS tarball bundled here is pinned by digest and equals the digests HOSTS pinned for its own eval.

## Learned

- Reading the real registry showed what a Case cannot: UNKNOWN is the honest answer until the authorization declares the publisher. The first run was UNKNOWN for `npmUser` (shown, not declared), the second for the missing Ship evidence, the third PASS with the manual path. Each of the first two was correct for what was declared at the time.
- The review found a real gap in the PLAN that the Cases had not: a Pack receipt with an authorization would have let the staged-release lifecycle pass without Ship evidence (#4606), and a release published by hand could then never confirm (#4608). Both were settled by narrow amendments before the DO moved.
- Bundling a dependency puts its own folder names in our tarball. HOSTS builds into `dist/13-source/`, which tripped the source-folder assertion of TC58 (#4604). A Case that inspects the package's own paths should say so.
- HOSTS answers UNKNOWN when npm exits 0 without a stage id it can read. The receipt is written in that case too: the answer is evidence either way.

## Lacked

- A Case that runs a real npm. Everything here uses a double, as planned. The first real `npm stage publish` will be the first time the whole chain runs, and it is not authorized.
- SHARES declarations for PACKAGES to compile against (the stopgap from CHG25 stays) and a HOSTS release on npmjs instead of a vendored tarball.
- Engineering's CHG30 workflow, which places `authorization.json`, `receipt.json` and `confirm.json` in the release folder and keeps its own workflow evidence apart from the Ship receipt.

## Longed For

The rest of step 6 (`bind` as a shared helper, the CHG8 and CHG10 Cases promoted into requirement Cases, removing the local and observation modes once nothing needs them) and the move of PACKAGES onto HOSTS (step 7).

## Closed

The Change is closed on its collector. Nothing is claimed about `main`. No npmjs staging or publication, WIRE, credential configuration, permission or ruleset change was done or authorized.
