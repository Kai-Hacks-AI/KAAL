# ACT - PACKAGES ships and confirms the verified artifact

This retrospective covers the DO [#4047](https://github.com/Kai-Hacks-AI/KAAL/pull/4047) of the [capability PLAN](../../../../../../../packages/kaal-packages/02-changes/C8/plan.md) (PLAN #3981, amendments #3991, #4000, #4012). The DO is merged on the collector `kaal/engineering/kaal-packages-c8`, behind the freshness SYNC #4043.

## Liked

- The command contract stayed in SHARES. `ship` and `confirm` take their status, exit code and `kaal-shares/result@1` envelope from the SHARES library and keep the PACKAGES report in `detail`. There are no local exit codes. TC26 read the SHARES Observer report (16 of 16 GREEN) before the DO started.
- The CPO review made the status model sharper than the PLAN had it: an established negative (missing or mismatched authorization, failed protection, modified artifact, an observed absent or wrong dist-tag) is FAIL, unavailable evidence (no protection result, missing artifact, unreadable dist-tag record or staged record) is UNKNOWN, and a command that cannot judge (usage, incomplete consumer policy) is ERROR. The Cases assert these through the SHARES library.
- TC4 and the Cases that need protection evidence now obtain it from a probe of a disposable destination (a second write to an existing version, existing bytes checked), as the original TC4 specified. An unprotected destination yields `verified: false` and Ship refuses.
- Ship delivers as the consumer policy releases it, staged or immediate, and gives no approval. Confirm reads the destination's own staged record and never echoes the requested channel.

## Learned

- SHARES consumption before npmjs: Kai decided on a bundled dependency from the verified local tarball, replaced by the npmjs dependency when SHARES is published. The pattern is in `packages/kaal-packages/14-operations/shares-dependency.md` for the other consumers. The tarball lives in `vendor/` and has to be force-added because `*.tgz` is ignored. `package-lock.json` records it so `npm ci` works offline, and the offline install of the packed tool proved a `file:` bundled spec installs.
- The first DO moved a Case's stdout assertions to the envelope's `detail`, and the review accepted that. A fixture that returns a literal `verified: true` is not evidence; the review caught it. Fixture evidence should be produced by the thing it claims to evidence.
- A collector cut before a supplier is promoted cannot read that supplier GREEN. The DO waited for the freshness SYNC (#4043, Promoting).
- Reading the unreadable: the first Confirm treated an unreadable dist-tag record as a mismatch. Whether evidence is unavailable or observed negative is a distinction to settle for every check, not only the first.

## Lacked

- A reusable way to run the long Pick and Pack Cases. Each Case builds the tool and a package, about 50 seconds, so the C8 set takes minutes locally.
- The CHG10 gap amendment (a real Ship refusing without protection evidence, an authorization bound to the exact artifact) is not written yet. It needs this interface on main first.

## Longed For

- The promotion of this collector, then SHARES on npmjs so the bundled `file:` spec becomes the registry dependency.
- A real destination for Ship, which is CHG10 and rc.1 and later. rc.0 stays a manual first publish by Kai.

## Closed

The DO is closed on its collector. TC22, TC23, TC4, TC5 and TC26 are GREEN there. The local disposable destination is the only scope: no npmjs publication, ruleset or WIRE was done, `package.json` is still `private`, and `14-operations/release-readiness.md` records that. Nothing is claimed about `main` before the promotion.
