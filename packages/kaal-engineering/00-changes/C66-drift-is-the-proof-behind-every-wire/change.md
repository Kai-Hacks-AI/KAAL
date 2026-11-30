# C66 change

## The model, in four sentences

DRIFT is Deployed Reality Ignores Filed Truth (Kai, 30 Nov). The filed truth is what main holds; the deployed reality is what is installed. A WIRE only installs what main already holds, so its proof is not a red Case but a comparison that can be repeated: the installed state against the filed truth. Between a promotion and its WIRE the comparison says "not yet installed", which is detective and never a CI red; it must also age, so that a source that waits for its WIRE forever is seen.

## Who does what

| Piece | Owner | What exists today (observed) | What this design asks |
| --- | --- | --- | --- |
| The judge | Controls | `judgeDrift` and `judgeDriftSet` with modes pinned, audit and correcting, states pinned, drift, outdated and unknown, and a census of live items against declared ones; pure, dependency-free; in the collector `kaal/controls/drift` (C187), not on main | reaches main; adds the age: an outdated state older than a stated limit is reported `overdue` (controls' own Change) |
| Filed truth for files | Release | `05-src/wiring/workflows/` and `hooks/` hold the sources; `A67-delivery-locations` declares which roots are wirable | declare in A67 the one mapping from a source folder to its installed folder (`wiring/workflows/<name>` to `.github/workflows/<name>`), as data |
| The comparison, composed | Engineering | none; `wire-judge.mjs` is the install judge at merge | this Change: reads the sources and the installed files, hands plain data to the injected judge |
| Running it | Guard | the Operations audit run is Guard's C235; Guard answers from repository files | the audit run subscribes the drift control and runs it in `audit` mode; Guard never judges, holds no allowance, acts nothing |
| Scheduling it | Release | schedules and wiring points are Release's | a daily run beside the nightly run (a WIRE, Kai's go); read-only and detective |
| Reading the host | Hosting | `execute` and file facts | git and file reads go through Hosting; no new export asked |

## What Engineering builds (first slice: installed files)

A module in `engineering/placement/drift/`, `files.mjs`, pure but for the reads it is handed (`readAt(ref, path)`, `lastChange(path)`, `list(dir)`). For each source file under a declared source folder it builds one item for `judgeDriftSet`:

- **id** the installed path.
- **live** the installed file as it is on the tip of main (workflows run from the default branch), as plain data: its path and its sha-256 and text.
- **pin** the commit at which the installed file last changed (the WIRE that put it there).
- **pinned** the source as it stood at that pin; **main** the source at the tip.

Reading it: live equal to pinned and main equal to pinned is `pinned`. An installed file that differs from the source at its pin is `drift` (it was edited after its WIRE). A source that changed on main after the install is `outdated`: "not yet installed". The age is the time since the source's last change on main (`lastChange`), handed on as `since` for Controls' `overdue`. An installed file with no source, or a source with no installed file, is a census finding (live without declaration, declared without live). A removal declared by a WIRE is judged as `wire-judge` judges it (the target is gone and the preimage hash matches) and is not reported as a missing install. The comparison reuses `wire-judge`'s rule (a copy is equal when the text is equal; a move or a removal by sha-256) and adds no second rule: the shared part is one function both call, in a follow-up if it needs moving.

Everything goes into the judge as plain data; the judge is injected, as in the red path. No package gains a code dependency on Controls through this.

## Detective, read-only, daily

The run is read-only: it holds no write permission, never corrects (the `correcting` mode is not used here), and reports. A drift or an overdue "not yet installed" is a finding with its cause, never a CI red and never a block. It runs in `audit` mode daily beside the nightly run. It neither authorizes nor blocks a promotion by itself, as for the nightly OS run: "run what a change needs, inspect everything daily".

## Out of scope, marked

Rulesets, repository variables, Apps and secrets have no filed truth today. Rulesets will get it as JSON in the repository (Release's ruleset facts note names the source, the pin record and the missing `merge_queue` rule of `promoting`); variables will get it through `flags.json` (engineering/C62, release B7). An App credential with Administration: read is needed to read rulesets and is a hand step for Kai. All of that is later, under its own PLAN, and not in this slice.

## Per-owner PLANs by element id

1. **controls:** the drift judge reaches main (C187) and gains the age (`overdue`).
2. **release:** A67 declares the source-to-installed mapping; the daily schedule is a WIRE with Kai's go.
3. **guard:** C235's audit run subscribes the drift control through `guard.json`.
4. **engineering:** this Change, C66.
Each is its own PLAN by its owner; none is written by Engineering.

## Two new Cases

Both RED in this PLAN (`.red.mjs`), one per commit.

- **T1961 (F262).** `fileItems` gives, for a source and its installed file: `pinned` data when both are equal at the pin and on main; `drift` data when the installed text differs from the source at its pin; `outdated` data with a `since` when the source changed on main after the install; a census finding for an installed file with no source and for a source with no installed file; and UNKNOWN when a file cannot be read. The judge is a fake that records its inputs.
- **T1962 (F263).** The module holds no write: it imports no file writer or network module, receives only readers, and names no mode other than `audit`.

## Not here

Any WIRE, workflow, schedule, ruleset, variable, flag or enforcement; the judge (Controls), the age (Controls), A67 (Release), the audit run (Guard). Ruleset and variable drift. The comparison is not yet asked to block anything.
