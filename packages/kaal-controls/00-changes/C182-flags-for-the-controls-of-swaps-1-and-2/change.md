# C182 change

## PLAN

1. Record the intent I40, the Requirement F240 and the Case T1744 (plain `.test.mjs`). The Case is enduring: it holds for these entries and for every later control, flip or swap. What this Change adds is its own acceptance evidence (below), not a permanent rule.
   - T1744 reads the plain workflow sources of release (`engineering/release-management/05-src/wiring/workflows/*-plain.yml`), takes every record named by `KAAL_CONTROL_RECORD`, reads its `id:`, and requires `flags.json` to hold an entry for that id at every station a target can have. The stations are the answers of release's `stationOf` over a target of each lineage, never a list of the Case's own. Negative Cases over made-up facts: a control missing at one station is refused naming the control and the station; the same number of another capability does not count. RED on `main`: five controls have no entry.
   - T1742 and T1743 (F239) already cover the identity, the name convention and the values of every entry, so they judge the new entries without change.
   - Run GREEN against the file with the twenty entries (not committed). Without them the suite is the existing Cases GREEN and T1744 RED.
   - Acceptance evidence of this Change, checked once at its DO and recorded in its ACT, outside the permanent suite: exactly twenty new entries, the five controls at `Collecting`, `Hotfixing`, `Promoting` and `Wiring`, named `KAAL_RELEASE_VERIFY_FRESHNESS` (CTL37), `KAAL_RELEASE_VERIFY_SYNCHRONIZATION` (CTL38), `KAAL_RELEASE_VERIFY_AUTO_MERGE_METHOD` (CTL39), `KAAL_RELEASE_VERIFY_GITHUB_ALONE` (CTL42) and `KAAL_RELEASE_VERIFY_DELIVERY` (CTL23), all `advisory`; the eight entries of C181 unchanged; no workflow or hook supplies `KAAL_FLAGS`.
2. No script, workflow, record or ruleset change in the PLAN.

## DO

Not authorized by this PLAN. On its merge into the collector `kaal/controls/release-flags`:

1. Add the twenty entries to `engineering/14-operations/controls/flags.json`, sorted by control and station, one name per control in the convention `KAAL_<CAPABILITY>_<CONTROL>`, the control part taken from the record's own folder name as C181 did (`CTL40-verify-promotion-origin` is `VERIFY_PROMOTION_ORIGIN`).
2. T1744 GREEN; the whole package suite GREEN under the lane. Mutations run on the file, each caught: one entry removed (named control and station), a control of another capability with the same number, a name outside the convention, an unknown value.
3. ACT: a retro entry in the collector. Then the Promoting thread promotes the collector, with CPO review. Release is told when it is on `main`.

## Why advisory, and why these names

`advisory` makes a control run and report without blocking, the first step of the stepwise escalation. The entries are inert: nothing supplies `KAAL_FLAGS` until the swap WIRE of the check, so they change no behaviour. The names follow the record folder so a reader finds the control from the flag. If Release asks for other names, the Case follows its list before the DO.

## Order and ownership

Release/C203 (#3111) declares `preventive` in the five records; this Change holds their flags. The two are independent in content and both are needed before `adoption-ready` for a swap. The values stay `advisory`: the flip to `on` is the Owner's separate go, per check, after the advisory runs, and then the swap WIRE.

## Not here

No flip, WIRE, escalation, ruleset, required check, workflow, record declaration or npm publish. Nothing is switched on. No change to the eight entries of C181 and none for check 3 (admission has no flag).
