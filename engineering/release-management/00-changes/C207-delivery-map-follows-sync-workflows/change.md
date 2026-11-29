# release/C207: the delivery map names the sync workflows that replace sync-review.yml

## Reason
release/C173 (on main) replaced the one `pull_request_target` workflow `sync-review.yml` with two sources: `sync-verify-plain.yml` (job `judge Sync`, running `cli.mjs verify`) and `sync-act.yml` (jobs `sign Sync`, `approve Sync` and `review Sync`, running `cli.mjs sign`, `approve-judged` and `review`). Its WIRE installs those two and removes `sync-review.yml` in one step. `delivery-map.json` (the map of verify Adapter, release/C139) still has the row `release/CTL7 -> .github/workflows/sync-review.yml`, and a map row cannot change in that WIRE: the map is a solution file, and `.github` travels alone. Without this Change the WIRE would leave a row naming a file that is gone and two delivered files that no row names. verify Adapter is detective, so it would say UNKNOWN and never FAIL, but what it says would be untrue of the repository.

## The contract
- The row of `release/CTL7` names `.github/workflows/sync-verify-plain.yml` with the entry `engineering/release-management/05-src/sync-review/cli.mjs`.
- Two rows are added, `release/CTL8` (approve Sync) and `release/CTL9` (review Sync), each naming `.github/workflows/sync-act.yml` with the same entry.
- No row names `sync-review.yml`.
- The delivered file of each of the three rows is the file of a source of the same name in `05-src/wiring/workflows/`, so a row can only name what a WIRE can install.
- Nothing else in the map changes: the inventory, the other rows, `notControls`, and the adapter path stay as they are.

## Cases (an executable draft, RED today; the DO renames it to `.test.mjs` unchanged)
- release/T1813 (acceptance): the contract above, read from `delivery-map.json` and from the list of sources. Red: the map still has the row for `sync-review.yml`, and no row for CTL8 and CTL9.

## DO
Edit three rows of `05-src/adapter/delivery-map.json` and rename T1813. No other file changes.

## Not in this Change
No WIRE, no installed workflow, no flag, no ruleset. verify Adapter stays detective, and the map's other rows are untouched. Which check names the sync jobs report is release/C173's, unchanged.

## Order
The map change lands before the C173 WIRE, so the post-WIRE state is true. In the interval the three rows name files not installed yet, which verify Adapter reports as UNKNOWN (detective), as it would report the unmapped files after the WIRE.
