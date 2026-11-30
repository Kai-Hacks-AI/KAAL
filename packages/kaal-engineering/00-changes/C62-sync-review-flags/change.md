# C62 change

## Design

**Switches are rows.** A row of `flags.json` is `{ control, place, name, value }` and the library (`validateFlags`) requires a recognized value for every preventive or detective control in every place it runs. So:

- `release/CTL8` (preventive) gets a row for each place it runs, name `KAAL_SYNC_APPROVE`. Today's rule "a dry run unless exactly `on`" is the library's own state: the value `advisory` is the dry run and `on` is the real approval. The first rows say `advisory`, the same as today's unset variable. A change of value to `on` is the Owner's own step (the approve-on go), made in a pull request, never an environment edit.
- `release/CTL7` (detective) gets a row for each place it runs. Its name and value are Release's to name (it follows the mode its record declares in `stations:`).
- `release/CTL9` (corrective) is not validated by the library, so it has no row unless Release's entry needs one.

**The reviewer is dropped (Kai, 30 Nov).** `KAAL_SYNC_REVIEWER` is not moved. Kai handles the case where the author is the only owner with two accounts, so CODEOWNERS stays the only source of whom to ask. There is no reviewer record, no `sync-review.json` and no flag row for it. Removing the fallback from `review Sync` and deleting the variable are Release's (B7); Kai deletes the variable by hand when asked.

**Who reads them.** Release's entry (`05-src/sync-review/cli.mjs`) reads the flag through the C167 mechanism (`entry-flag.mjs`, the controls library decides the meaning) from the base of the pull request as Git data, never from the candidate. Release adapts the entry and T1683 and T1685; this Change does not touch the entry.

**Places (Release, 30 Nov).** A SYNC runs into `kaal/**`, `hotfix/**` and `wire/**`, never into main, so CTL7 and CTL8 each run at `Collecting`, `Hotfixing` and `Wiring` only. CTL7 (verify Sync) is detective and CTL8 (approve Sync) is preventive at all three. Release declares this in its records in its own PLAN (backlog engineering/release/B7, after the check 5 WIRE). The DO adds six rows: `release/CTL8` and `release/CTL7`, each at the three places. CTL8 starts at `advisory` (today's dry run). CTL7 is `on` at all three places (Release, 30 Nov: it runs and reports live, and no ruleset names a `Sync` context as required, so it blocks nothing by itself; D9, no CTL7 weakening). I checked this against the library: `flagState` reads `on` as PREVENTING and `advisory` or `off` as ADVISORY (stamped, so it would stop counting), and the adapter runs a control in the mode its record declares when the flag is `on` and in `detective` when it is `off`. CTL7 is declared detective, so `on` means run and report, never block, which is what it does today.

## One new Case

T1924 (F256), RED in this PLAN (`.red.mjs`): `flags.json` holds a row for `release/CTL8` named `KAAL_SYNC_APPROVE` at `Collecting`, `Hotfixing` and `Wiring`, each `advisory`, and a recognized row for `release/CTL7` at the same three places, and none of its rows names `KAAL_SYNC_REVIEWER`.

## Not here

No `sync-review.yml`, workflow, variable, ruleset, WIRE or approve-on change; no entry change (Release). Not urgent for 2 December.

## PLAN amendment (30 Nov): the reviewer is dropped

Kai decided to drop `KAAL_SYNC_REVIEWER` entirely. The reviewer record and its Case T1925 are removed from this PLAN, and F256 loses its point 2 record. T1924 covers the flag rows only (CTL8 `advisory` and CTL7 `on` at Collecting, Hotfixing and Wiring) and still asserts that no flag row names the reviewer. Nothing else changes.
