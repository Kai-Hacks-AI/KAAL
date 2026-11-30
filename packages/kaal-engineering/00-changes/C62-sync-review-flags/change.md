# C62 change

## Design

**Switches are rows.** A row of `flags.json` is `{ control, place, name, value }` and the library (`validateFlags`) requires a recognized value for every preventive or detective control in every place it runs. So:

- `release/CTL8` (preventive) gets a row for each place it runs, name `KAAL_SYNC_APPROVE`. Today's rule "a dry run unless exactly `on`" is the library's own state: the value `advisory` is the dry run and `on` is the real approval. The first rows say `advisory`, the same as today's unset variable. A change of value to `on` is the Owner's own step (the approve-on go), made in a pull request, never an environment edit.
- `release/CTL7` (detective) gets a row for each place it runs. Its name and value are Release's to name (it follows the mode its record declares in `stations:`).
- `release/CTL9` (corrective) is not validated by the library, so it has no row unless Release's entry needs one.

**The reviewer is data, not a mode.** `KAAL_SYNC_REVIEWER` is a person, and a flag value is a mode the library recognizes. It does not go in `flags.json`. It goes in a small consumer-config record next to it, `engineering/14-operations/controls/sync-review.json`, schema `kaal-engineering/sync-review@1`, `{ "reviewer": "<login>" }`, owned by Engineering with the flags (D5: consumer config). Its value is the person Kai names; this PLAN holds none, and the record's DO is not made until Kai gives the login.

**Who reads them.** Release's entry (`05-src/sync-review/cli.mjs`) reads the flag through the C167 mechanism (`entry-flag.mjs`, the controls library decides the meaning) and the reviewer from the record, both from the base of the pull request as Git data, never from the candidate. Release adapts the entry and T1683 and T1685; this Change does not touch the entry.

**Places (Release, 30 Nov).** A SYNC runs into `kaal/**`, `hotfix/**` and `wire/**`, never into main, so CTL7 and CTL8 each run at `Collecting`, `Hotfixing` and `Wiring` only. CTL7 (verify Sync) is detective and CTL8 (approve Sync) is preventive at all three. Release declares this in its records in its own PLAN (backlog engineering/release/B7, after the check 5 WIRE). The DO adds six rows: `release/CTL8` and `release/CTL7`, each at the three places. CTL8 starts at `advisory` (today's dry run). CTL7 is `on` at all three places (Release, 30 Nov: it runs and reports live, and no ruleset names a `Sync` context as required, so it blocks nothing by itself; D9, no CTL7 weakening). I checked this against the library: `flagState` reads `on` as PREVENTING and `advisory` or `off` as ADVISORY (stamped, so it would stop counting), and the adapter runs a control in the mode its record declares when the flag is `on` and in `detective` when it is `off`. CTL7 is declared detective, so `on` means run and report, never block, which is what it does today.

## One new Case

T1924 (F256), RED in this PLAN (`.red.mjs`): `flags.json` holds a row for `release/CTL8` named `KAAL_SYNC_APPROVE` at `Collecting`, `Hotfixing` and `Wiring`, each `advisory`, and a recognized row for `release/CTL7` at the same three places, none of its rows names `KAAL_SYNC_REVIEWER`, and the reviewer record is a whole `kaal-engineering/sync-review@1`.

## Not here

No `sync-review.yml`, workflow, variable, ruleset, WIRE or approve-on change; no entry change (Release). Not urgent for 2 December.

## PLAN amendment (30 Nov): the reviewer record is its own Case

T1924 asked for the flag rows and the reviewer record together. The reviewer login is the value of the live `KAAL_SYNC_REVIEWER` variable, which neither Release nor Engineering can read from here, and it is Kai's to give. The flag rows must not wait on it. So T1924 now covers the flag rows only (CTL8 `advisory` and CTL7 `on` at Collecting, Hotfixing, Wiring, and no row for the reviewer), and the reviewer record is T1925 (F256 point 2), RED in this PLAN and left RED until the login is given and moved unchanged into the record. Nothing else changes.
