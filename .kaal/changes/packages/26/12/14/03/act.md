# ACT - PACKAGES keeps a release readiness record (CHG32)

This retrospective covers the PLAN [#5092](https://github.com/Kai-Hacks-AI/KAAL/pull/5092), its amendment [#5121](https://github.com/Kai-Hacks-AI/KAAL/pull/5121), the REQ31 index restore [#5157](https://github.com/Kai-Hacks-AI/KAAL/pull/5157) and the DO [#5160](https://github.com/Kai-Hacks-AI/KAAL/pull/5160), on the collector `kaal/engineering/kaal-packages-chg32`.

## Liked

PACKAGES now has the same kind of record GUIDES has: `14-operations/release-readiness.md` names what stands between the package and `0.0.1-rc.0`, and the enduring Case T22 (TC90) verifies REQ31 by comparing the record with its sources. Observed rows agree with the manifest, the lock and the change index (every delivered Change has an ACT, a Case it left behind and a cited promotion, CHG33 and CHG34 included). Decision rows carry a link: the Owner's no-bundle decision, mandatory evaluation, the consumer demonstration as a publication gate, the release tag and the manual first publish. The criterion `HOSTS from npmjs` reads "not met" today, and the Case keeps it honest: it must agree with the lock, the manifest and the absence of a vendored HOSTS tarball.

## Learned

- A SYNC replaces `requirements.md` with main's copy and drops the collector's index row; the row is restored by a separate amendment before the DO (#5157, as with CHG34).
- The CPO's review found two gaps in the Case itself (CHG33 and CHG34 missing from the delivered list; the vendored tarball not checked). A negative run, with the tarball removed while the record still said "not met", failed as it should.
- The whole suite ran 148 Cases: 147 passed, 0 failed, 0 skipped, and 1 is reported as UNKNOWN, not passed: TC78, the block Case for Engineering CHG48, which says "no Observer report supplied". It is a to-do result by design.

## Lacked

- The `dependencies` and `HOSTS from npmjs` rows describe bundled libraries; CHG36 (npm consumption, no bundle) changes them, and HOSTS `0.0.1-rc.2` must first be on npmjs.
- Nothing yet records the release tag precondition (CHG35), the evaluation scope, or the Pick and Pack at the release commit.

## Longed For

HOSTS rc.2 on npmjs, then CHG36's DO (the criterion becomes met), CHG35's release-tag precondition, then the evaluation and the independent consumer demonstration, each its own decision.

## Closed

The Change is closed on its collector. Nothing is claimed about `main`. The record authorizes nothing: no Pick or Pack for release, evaluation, tag, publication, WIRE, ruleset or permission change was done or authorized, and no other package was changed.
