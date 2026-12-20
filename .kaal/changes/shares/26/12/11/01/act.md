# ACT - SHARES CHG10, the rc.0 Confirm recorded in the release folder

This retrospective covers [SHARES CHG10](../../../../../../../packages/kaal-shares/02-changes/CHG10/plan.md): the PLAN [#4891](https://github.com/Kai-Hacks-AI/KAAL/pull/4891) and the DO [#4899](https://github.com/Kai-Hacks-AI/KAAL/pull/4899). PACKAGES confirmed `@kaihacksai/kaal-shares@0.0.1-rc.0` on 2026-12-11 for `next` and `latest`, and the release record still said Confirm was outstanding, which blocked a consumer. Nothing is published or changed on the registry.

## Liked

- The evidence went in byte for byte as PACKAGES delivered it (`02-releases/0/0/1/rc.0/confirm.json`), and the change Case TC442 checks version, integrity, dist-tag, outcome and the manual-publication marker, so the record cannot drift from the reports.
- The record states what Confirm does not show, in PACKAGES' own words: no Ship evidence, `firstPublication` is the Owner's declaration, no staging claimed.
- No source or Skill file changed, so the Skill digest and RH1 were untouched and no re-record was needed.

## Learned

- A consumer was blocked by a stale line in our record while the evidence already existed elsewhere. Moving evidence into the release folder as soon as it exists would have avoided the wait.
- The CPO did not independently repeat the registry read; the record rests on PACKAGES' observation.

## Lacked

- The authorization-after-publication defect (authorization 10:48:01Z, publication 10:33:08Z) is not waived and not changed by this record.
- The CHG5 blocks are not turned GREEN by this Change; their Cases say whether they are met.
- The rc.1 release PLAN does not exist yet and needs the Owner's go.

## Handed over

- Promoting takes the CHG10 collector to main. It carries no Skill or library change.
- CONTROLS stays subject to its own dependency and the Owner's go.

## Closed

The Change is closed on the collector when this ACT merges. No tag, authorization or publication is claimed.
