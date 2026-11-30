# C66 change

## The model, in four sentences

DRIFT is Deployed Reality Ignores Filed Truth (Kai, 30 Nov). The filed truth is what main holds; the deployed reality is what is installed. A WIRE only installs what main already holds, so its proof is not a red Case but a comparison that can be repeated: the installed state against the filed truth. Between a promotion and its WIRE the comparison says "not yet installed", which is detective and never a CI red; it must also age, so that a source that waits for its WIRE forever is seen.

## Who does what

| Piece | Owner | What exists today (observed) | What this design asks |
| --- | --- | --- | --- |
| The judge | Controls | `judgeDrift` and `judgeDriftSet` with modes pinned, audit and correcting, states pinned, drift, outdated and unknown, and a census of live items against declared ones; pure, dependency-free; in the collector `kaal/controls/drift` (C187), not on main | reaches main; no clock is added to it (the age is Engineering's) |
| Filed truth for files | Release | `05-src/wiring/workflows/` and `hooks/` hold the sources; `A67-delivery-locations` declares which roots are wirable | declare in A67 the one mapping from a source folder to its installed folder (`wiring/workflows/<name>` to `.github/workflows/<name>`), as data |
| The comparison, composed | Engineering | none; `wire-judge.mjs` is the install judge at merge | this Change: reads the sources and the installed files, hands plain data to the injected judge |
| Running it | Guard | the Operations audit run is Guard's C235; Guard answers from repository files | the audit run subscribes the drift control and runs it in `audit` mode; Guard never judges, holds no allowance, acts nothing |
| Scheduling it | Release | schedules and wiring points are Release's | a daily run beside the nightly run (a WIRE, Kai's go); read-only and detective |
| Reading the host | Hosting | `execute` and file facts | git and file reads go through Hosting; no new export asked |

## What Engineering builds (first slice: installed files)

A module in `engineering/placement/drift/`, `files.mjs`, pure but for the reads it is handed (`readAt(ref, path)`, `lastChange(path)` (the pin of an installed file), `history(path)` (the source's versions on main since the pin, oldest first, each `{at, text}`), `list(dir)`). For each source file under a declared source folder it builds one item for `judgeDriftSet`:

- **id** the installed path.
- **live** the installed file as it is on the tip of main (workflows run from the default branch), as plain data: its path and its sha-256 and text.
- **pin** the commit at which the installed file last changed (the WIRE that put it there).
- **pinned** the source as it stood at that pin; **main** the source at the tip.

Reading it: live equal to pinned and main equal to pinned is `pinned`. An installed file that differs from the source at its pin is `drift` (it was edited after its WIRE). A source that changed on main after the install is `outdated`: "not yet installed". The age is the time since the divergence began: the earliest change in the unbroken run of source versions that all differ from the installed file (`history`), so repeated source edits do not reset it and a version equal to the installed file ends the run; computed here from `since`, `now` and a `limit` (see below), not by the judge. An installed file with no source, or a source with no installed file, is a census finding (live without declaration, declared without live). A removal declared by a WIRE is judged as `wire-judge` judges it (the target is gone and the preimage hash matches) and is not reported as a missing install. The comparison reuses `wire-judge`'s rule (a copy is equal when the text is equal; a move or a removal by sha-256) and adds no second rule: the shared part is one function both call, in a follow-up if it needs moving.

Everything goes into the judge as plain data; the judge is injected, as in the red path. No package gains a code dependency on Controls through this.

## Two layers (amended with Guard, Release and Controls, 30 Nov)

**Layer 1, `compareFiles` (what Guard's audit takes).** Pure and synchronous over local inputs only: the installed files and the sources as files already in the checkout (main's tip), no network, no git history. It returns one finding per path, `{ path, state }`, with `state` one of `same`, `differs`, `missing` or `unreadable`; a path it cannot read is `unreadable`, never `same`. A source with no installed file is `missing`. Guard turns any `unreadable` into exit 2, any `differs` or `missing` into exit 1 (detective, in audit mode nothing blocks) and all `same` into exit 0, and passes the folder `guard.json` guards as the root. The comparison of one pair is Release's one pure `pairHolds(kind, { source, target, preimage, sha256, hash })`, which Release extracts from `wire-judge` (the tests are inline there today) and which both call. The first slice sends it plain texts for `copy` and `removal`; `move` comes later. The merge-time rules of `wire-judge` (`wirableTarget`, the companions) are not state rules and drift does not reuse them.

**Layer 2, `fileItems` (what Controls' judge takes).** It needs git history (the pin and the age), so it takes injected readers. It tells drift (an installed file edited after its WIRE) from outdated ("not yet installed"), which layer 1 cannot, and hands the plain data to Controls' judge. Guard does not need it for the first audit; the daily run can add it.

**The mapping is data per source file (Release, A67):** workflows map by name (`wiring/workflows/<n>` to `.github/workflows/<n>`), but hooks do not (`hooks/pre-push-dispatcher` installs as `.githooks/pre-push`, and `.githooks/` also holds `new` and `old` with no source), so A67 declares a folder rule plus explicit entries for names that differ, and lists what is installed by hand. No list lives in my module.

**Census on day one (Release, observed):** many installed workflows have no source (ci, codeql, engineering, release, sync-review, merge-group and about ten more) and three sources are not installed (show-wip-page, verify-adapter, verify-history). These are real, and the census marks an installed file with no filed truth as "no filed truth yet", not as drift, until A67 declares it or it is declared hand-installed.

**The pin** (the last commit that changed the installed file) is the WIRE only for wired files; for a hand-installed file it is another commit. That is fine for drift and the report says which it is.

**The age lives in Engineering's composition (Kai, 30 Nov, via Controls).** Controls' judge gets no clock and no `overdue`; it stays as it is. The composition computes the age of a "not yet installed" item from `since` (the time the current divergence began) and a stated `limit`, with `now` handed in as an input, and reports `{ since, days, overdue }` beside the judge's answer. It is a detective report in the daily run and gates nothing, so it is not a timing-dependent check in the sense of B5 (nothing waits on it and nothing fails on its clock); a clock only decides a label. The limit is data of the instance, set by Release with the schedule.

## Detective, read-only, daily

The run is read-only: it holds no write permission, never corrects (the `correcting` mode is not used here), and reports. A drift or an overdue "not yet installed" is a finding with its cause, never a CI red and never a block. It runs in `audit` mode daily beside the nightly run. It neither authorizes nor blocks a promotion by itself, as for the nightly OS run: "run what a change needs, inspect everything daily".

## Out of scope, marked

Rulesets, repository variables, Apps and secrets have no filed truth today. Rulesets will get it as JSON in the repository (Release's ruleset facts note names the source, the pin record and the missing `merge_queue` rule of `promoting`); variables will get it through `flags.json` (engineering/C62, release B7). An App credential with Administration: read is needed to read rulesets and is a hand step for Kai. All of that is later, under its own PLAN, and not in this slice.

## Per-owner PLANs by element id

1. **controls:** the drift judge reaches main (C187, a promotion Kai times; until then the composition imports it from the collector for the PLAN).
2. **release:** extracts `pairHolds` from `wire-judge`; A67 declares the mapping per source file and what is installed by hand; the daily schedule is a WIRE with Kai's go.
3. **guard:** C235's audit run subscribes the drift control through `guard.json`.
4. **engineering:** this Change, C66.
Each is its own PLAN by its owner; none is written by Engineering.

## Two new Cases

Both RED in this PLAN (`.red.mjs`), one per commit.

- **T1974 (F262, item 4).** The items pass through the actual Controls judge. `live`, `pinned` and `main` carry only content (`text`, `sha256`), so identical content at different paths is equal; `judgeInput` hands the judge its three arguments (`declared`, whole `scans`, `items`). The Case reads Controls' `drift.mjs` where Controls keeps it, so it is RED until that judge is in the tree (Controls PR #3455) and then until the DO lands. Engineering imports no Controls code.
- **T1966 (F262, item 3).** Repeated source changes while the installation stays outdated keep the first `since`, so an overdue installation stays overdue; a source version equal to the installed file ends the run and the next difference starts a new one; a source equal to the installed file has no age.
- **T1961 (F262).** `fileItems` gives, for a source and its installed file: `pinned` data when both are equal at the pin and on main; `drift` data when the installed text differs from the source at its pin; `outdated` data with a `since` when the source changed on main after the install; a census finding for an installed file with no source and for a source with no installed file; and UNKNOWN when a file cannot be read. The judge is a fake that records its inputs.
- **T1962 (F263).** The module holds no write: it imports no file writer or network module, receives only readers, and names no mode other than `audit`.

## Not here

Any WIRE, workflow, schedule, ruleset, variable, flag or enforcement; the judge (Controls), the age (Controls), A67 (Release), the audit run (Guard). Ruleset and variable drift. The comparison is not yet asked to block anything.

## Amendment: incomplete evidence is UNKNOWN (CPO review of the DO)

`judgeInput` discarded unknown paths and always emitted `skipped: []`, so a drift run that could not read everything could be certified. F262 gets clause 5. Two new Cases, RED in this amendment (`.red.mjs`), one per commit, against Controls' actual judge:

- **T1984 (F262, clause 5).** An unreadable installed file or source, and a failed listing, make the run UNKNOWN through `judgeDriftSet`.
- **T1985 (F262, clause 5).** History that cannot be read for an outdated source is reported unknown by `fileItems` and the run is UNKNOWN through the judge, never an item without its age.

## Amendment: an empty history is incomplete evidence (CPO re-review of the DO)

For an outdated installation (the install is as it was wired, the source has moved on) the age needs a history that holds a version differing from the installed text. An empty history, or one with no such version, cannot establish the divergence; it was read as "valid, no age". F262 clause 5 now says it is UNKNOWN through the judge. One existing Case changes: T1974 handed an empty history for its moved source and now hands one valid version (`A2`); its other expectations are as they were. One new Case, RED here (`.red.mjs`):

- **T2005 (F262, clause 5).** An outdated installation whose history is empty, or holds no version differing from the installed text, is reported unknown by `fileItems` and the run is UNKNOWN through Controls' actual judge; a valid history still gives the age.

