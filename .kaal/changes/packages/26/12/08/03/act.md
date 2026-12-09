# ACT - Pack checks a tarball in one pass and a tarball is made once (CHG24)

This retrospective covers the PLAN [#4452](https://github.com/Kai-Hacks-AI/KAAL/pull/4452) with amendment [#4455](https://github.com/Kai-Hacks-AI/KAAL/pull/4455), and the DO [#4457](https://github.com/Kai-Hacks-AI/KAAL/pull/4457), on the collector `kaal/engineering/kaal-packages-chg24`. It follows the CHG23 measurement: the bottleneck of the suite was Pack, not Case setup.

## Liked

The measurement led straight to the fix, and the CPO's reviews made the Cases honest before the DO. One `pack` of a small package with the PACKAGES tool tarball went from 49.3 s to 3.3 s, and the whole suite (the same 72 tests) from 758 s to 253 s. Pick and Pack give identical verdict, identity digest, content integrity and tarball integrity before and after for SHARES main, SHARES #4358, the HOSTS branch and GUIDES main, so artifact identity is preserved (`/mnt/project-files/packages/chg24/`). A symbolic link and a hard link in a tool tarball are each refused, with the link named and before `tar` is asked to extract anything (TC55). A Case `setup()` given a prepared tool tarball reads that file, checks its integrity and does not pack again (TC56). Pack still checks every tarball it is handed.

## Learned

- Writing the link Cases showed that my modified tarballs carried a `package/` directory entry, so the changed-file Case passed for the wrong reason. Each refusal Case should assert its own reason. A narrow PLAN amendment (#4455) fixed it.
- The collectors for CHG23 and CHG24 were both cut from main, so each lacks the other's work. TC56 shows reuse for the end-to-end `setup()` only; CHG23's source tier is not on this collector.
- The saving is larger than prepared-tarball reuse could give alone: Pack verifies the tarball on every call, so only the faster check helps a Case that packs.

## Lacked

- Reuse of a prepared tarball in both fixture tiers, which cannot be shown until CHG23 and CHG24 meet. The CPO asked for it before any PACKAGES promotion. The SYNC amendment repeats TC56 for `fixtures/source.mjs`.
- The CI row that makes a tarball once (`prepare packages`) and passes its path and integrity to the rows after it. That is Engineering's workflow (BLK1) and needs Owner's go to wire. Until it exists no run supplies a prepared tarball.
- Convergence with CHG22 and CHG23 on main.

## Longed For

Step 3, the TypeScript move, and then the SYNC amendment that joins CHG22, CHG23 and CHG24.

## Closed

The Change is closed on its collector. Nothing is claimed about `main`. No npmjs publication, ruleset, permission or WIRE was done or authorized.
