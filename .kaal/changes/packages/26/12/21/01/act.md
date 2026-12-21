# ACT - PACKAGES CHG37: the HOSTS bundle is built from an identified commit that carries the provenance source

This retrospective covers [CHG37](../../../../../../../packages/kaal-packages/03-changes/CHG37/plan.md). All of it is CPO approved and merged on the collector `kaal/engineering/kaal-packages-chg37`:
- PLAN [#5297](https://github.com/Kai-Hacks-AI/KAAL/pull/5297) (`275e8ef6`), with the CPO's review that bound the vendored tarball to the source content;
- DO [#5298](https://github.com/Kai-Hacks-AI/KAAL/pull/5298) (`ac84b373`).

The collector was created from `main` `678cf9e1`. `main` has not moved since, and HOSTS' tree is still `5affad43…`, so the source commit needed no amendment.

## Test results

All runs were on Linux with Node 24.24.0, with PACKAGES installed (`npm ci` in `packages/kaal-packages`).

| Run | Collector before the DO (`275e8ef6`) | After the DO (`1b513e77`, merged as `ac84b373`) |
|---|---|---|
| CHG37: TC93 and TC94 | 3 of 10 pass (the two guards and the negative test) | 10 of 10 pass |
| Every other PACKAGES Case (`11-requirements` and every Change Case) | 166: 162 pass, 4 fail | 166: 162 pass, the same 4 fail |
| Engineering CHG43 and CHG62 Cases, TC779 included | 185 of 185 | 185 of 185 |

- **The 4 failures** are CHG35 GAP1, tests 86 to 89 (the Ship tag gate). They were RED before CHG37, are held by CHG35's blocks, and this Change neither causes nor fixes them.
- **The bundle is what the PLAN predicted.** Pick on a Git archive of `002888f7` gave the content integrity `sha512-EpHt…`, and Pack gave the tarball integrity `sha512-FM6Y…`. Two builds gave byte-identical tarballs.
- **Regression detection is shown, not assumed.** Each mutation was applied to the DO on its own and then discarded, and each was caught:
  - M1, the old tarball back, with the lock and the recorded tarball integrity made to match it: TC93's correspondence test.
  - M2, the record names another commit (`2176ac7a`, with its own tree): TC93's source tests.
  - M3, a lock integrity that is not the tarball's: TC93's integrity test.
  - TC94, the old bundle installed: "observeProvenance states the source" is RED.

## Liked

- **The bundle is bound to its source by content.** TC93 rebuilds the content with PACKAGES' own Pick and compares the actual vendored tarball file by file, with PACKAGES' own `digest` and `contentDigest`. It does not rely on Pack being reproducible, even though it is.
- **PACKAGES stays a consumer.** The source reaches PACKAGES through HOSTS' `observeProvenance`. Authenticity stays with Engineering's verifier, and TC94's static check keeps verification logic out of PACKAGES.
- **The version and the release stayed apart.** The declared `0.0.1-rc.2` is unchanged. The record says that bundling it neither releases rc.2 nor selects its candidate.

## Learned

- **Integrity agreement is not provenance.** The PLAN's first TC93 checked that the lock, the record and the tarball agreed, and that Pick reproduced the recorded content. An old tarball with a matching lock and record passed those checks. The CPO's review added the correspondence, and the negative test proves that it closes the gap.
- **Install before you judge.** In my #5226 note I claimed that T16 and PACKAGES CHG30 GAP1 were RED on `main`. That came from a run without `npm ci`, and I corrected the claim on #5297. A PACKAGES Case run is valid only with PACKAGES installed.
- **Reset a clone completely.** A baseline taken after `git checkout -- .` kept staged trial files. `git reset --hard` with `git clean` gives a clean baseline.

## Lacked

- **No run reads the source from a real publication yet.** The publishing workflow's relation step can now come out PASS or FAIL rather than UNKNOWN by construction. That is shown only with HOSTS' recorded attestations, and a live run needs the publication gate and its demonstration.
- **This is an interim bundle.** CHG36 replaces it with the registry dependency once HOSTS is published.

## Longed For

In the CPO's order, the next step is the mandatory repository and workflow identity. It will compare with the publisher and the source that this HOSTS reports. Then come the publication gate and a controlled demonstration, the Owner's acceptance and release authorization, the HOSTS publication, and then GUIDES CHG30. #5293 stays separate, under its owner, before the trust refresh due 2027-02-12.

## Closed

CHG37 is closed on its collector. Promotion to `main` waits for the CPO's review. No tag, candidate selection, staging or publication was done, and no WIRE, ruleset or permission change. The HOSTS rc.2 HOLD and GUIDES CHG30 BLK1 are unchanged.
