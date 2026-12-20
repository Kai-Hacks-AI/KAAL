# ACT - Engineering CHG73: kaal-hosts.yml takes the capability shape (stage 1)

This retrospective covers [CHG73](../../../../../../../engineering/.kaal/02-changes/CHG73/plan.md): PLAN [#5251](https://github.com/Kai-Hacks-AI/KAAL/pull/5251), PLAN amendment 1 [#5253](https://github.com/Kai-Hacks-AI/KAAL/pull/5253) and DO [#5254](https://github.com/Kai-Hacks-AI/KAAL/pull/5254), all CPO approved and merged on the collector `kaal/engineering/hosts-workflow-shape`.

## Test results

- TC767 (the conf source decides impact), TC768 (identify states its decision) and TC769 (the judge finds the shape) were RED before the DO and are GREEN, 3 of 3.
- The Cases that pinned the old names (TC47, TC45, TC48) were named by amendment 1 and updated, every property kept. They are GREEN. The one deliberate adjustment: the identify row always runs, so "every row skipped" reads "every row but identify".
- Of 77 related workflow Cases, 70 are GREEN. The 7 reds (the CHG24/CHG25-era HOSTS workflow Cases and the six-scripts Case) are red on the collector without this change as well and are unchanged.
- The judge on the source `kaal-hosts.yml` with its conf: no conf finding and no finding of items 2, 3, 4, 6, 7, 8 or 9. Item 11 (lanes) is open by design.

## Liked

- The amendment before the DO caught three Cases that pin old names, so no Case was changed unannounced.
- One identify step shape now serves Engineering and HOSTS; HOSTS placed its package conf (#5252) the same day.

## Learned

- A path conf that lies under `packages/` is the package's, not Engineering's: Engineering states the need and the package places it.
- A shared script (planned-check.sh) carries row labels of several capabilities. The result `row` of the open rows still reads `planned hosts ...`; it is not touched here.

## Lacked

- The installed `kaal-hosts.yml` and `.github/.kaal/config/hosts.conf` still do not exist or differ from the source. They need their own WIRE with the Owner's own go, after promotion. Item 11 (lanes and `derive-verdict.sh`) is a separate Change.

## Longed For

Promotion by Promoting, then one WIRE (kaal-hosts.yml and hosts.conf). Then the item 11 Change, and the same shape for RELEASES and GUIDES.

## Closed

The Change step is closed on its collector `kaal/engineering/hosts-workflow-shape`. Nothing is claimed about `main` before the promotion. No WIRE, publication, ruleset or required-check change is made by it.
