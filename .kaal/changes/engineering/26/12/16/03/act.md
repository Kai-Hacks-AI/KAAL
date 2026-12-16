# ACT - Engineering CHG71: kaal-publishing.yml states a failed registry read

This retrospective covers [CHG71](../../../../../../../engineering/.kaal/02-changes/CHG71/plan.md): PLAN [#5235](https://github.com/Kai-Hacks-AI/KAAL/pull/5235) and DO [#5238](https://github.com/Kai-Hacks-AI/KAAL/pull/5238), both CPO approved and merged on the collector `kaal/engineering/publishing-failures`.

## Test results

- TC763 (a failed registry read is stated and blocks) and TC765 (the judge finds no item 5 finding) were RED before the DO and are GREEN. TC764 (a failed Ship or Confirm is never a pass) pinned behaviour that already held and stays GREEN. The three Cases are 10 of 10 GREEN.
- Related Cases of CHG30, CHG32, CHG36, CHG46 and CHG65 ran 102 of 103 GREEN. The one red, CHG46 GAP2 (TC635), is red on `main` without this change as well, and CHG70 updates it.
- In the workflows folder 122 of 123 are GREEN. The one red is TC725, declared debt. After this Change its Engineering findings are the drift of the installed `kaal-publishing.yml` only.
- The only masked failure was the registry read. Every other `|| true` of the workflow ends a `jq` extraction, and the stage and confirm steps already capture the status and fail on anything but a PASS.

## Liked

- The change is six lines in one source file, and the three Cases show it can pass while the 85 neighbouring Cases stay green.
- The outcome stayed as strict as before (BLOCKED, nothing staged); only the cause became visible.

## Learned

- A pipe, a heredoc and `|| true` can hide the cause of a failure even when the outcome is safe. The judge's item 5 flagged it, which is the judge doing its job.
- The Case for a step that gates a publication can run the real step against a fake HOSTS reader and a fake PACKAGES tool, so no registry is touched.

## Lacked

- The installed `.github/workflows/kaal-publishing.yml` still has the old text and still differs from its source (the drift). It needs its own WIRE with the Owner's own go. The WIRE has not been opened and is not authorised by this Change.

## Longed For

Promotion by Promoting, then the WIRE of `kaal-publishing.yml` with the Owner's go. Then TC725's Engineering half is green.

## Closed

The Change step is closed on its collector `kaal/engineering/publishing-failures`. Nothing is claimed about `main` before the promotion. No WIRE, publication, ruleset or authorization change is made by it.
