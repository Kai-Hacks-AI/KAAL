# C55 change

Asked by Kai (29 Nov, "work the masterplan through PLANs"), follow-up F1 of `/mnt/project-files/architecture/placement-and-ownership-model.md`, decision D2. It replaces the draft table in section 8a. It comes before any enforcement and before the migrations that touch `engineering/`.

## What the census found (29 Nov, main)

Measured, not inferred: of every file under `engineering/`, only the 11 files of `engineering/core` are byte-equal to a file in a package (`packages/kaal-core/payload`, which has 12; `core/LOVE.md` is not in `engineering/core`). Nothing else under `engineering/` equals anything under `packages/` or `.kaal/`. `.kaal/` holds only `changes` and `config`: there is no deployed N yet. Which folders are consumed, and by what kind (workflow, root `package.json`, a package, `.kaal`, another `engineering/` folder), is in the census output; that is a folder-based reference, a preliminary inventory and not proof of operational consumption.

## The design

**The vocabulary.** D2 gives two classes of machinery. **N+1**: deployed product artifacts, each traceable to a source revision; only deployable artifacts count, never a whole package folder. **X**: machinery Engineering maintains on its own, with an owner and a purpose, and no product destination required. A third value, **content**, is for what is not machinery at all: documents, records, Changes and Cases kept for a capability (for example Release's 1419-file `release-management` or Testing's `testing`). It is outside D2's pair and is not deployed; the inventory records it so that no folder is unclassified. The CPO decides whether `content` stays.

**`engineering/placement/census.mjs`** (KAAL-specific Placement tooling, not shipped; D3 home) reads the tracked files and prints, per top-level entry of `engineering/` (and one entry for the loose root files): the file count, the files byte-equal to a file under `packages/` or `.kaal/` (count, and which packages), and which kinds consume it. It states its basis: "folder reference, preliminary". With `--against <inventory.json>` it also lists `unlisted` (a folder with no entry) and `absent` (an entry with no folder) and says UNKNOWN when either is not empty, PASS otherwise, never FAIL: an unclassified folder is kept visible, not blocked. Exit 0 PASS, 2 UNKNOWN or unreadable.

**`engineering/placement/inventory.json`** has one entry per folder (and `root-files`): `folder`, `class` (`N+1`, `X` or `content`), `owner`, `purpose`, `consumedBy` (the census kinds, preliminary), and `evidence`. An N+1 entry also says `source` (the package path), `equal` (files byte-equal to it), `of` (files at the source), `missing` (source files absent from the copy) and `provenance`: `candidate` (byte equality only) or `verified` (the copy is made from a named source revision by a recorded deployment, with `revision` and `deployedBy`). Byte equality is not provenance, so nothing is `verified` until a deployment says so. An X entry needs only its owner and purpose, and carries no `destination`. On 29 Nov `core` is the one N+1 candidate: 11 of 12 payload files, `core/LOVE.md` missing, provenance `candidate`. That is dated evidence in the inventory, not something a Case pins.

**The inventory is data, not a ratchet.** No Case on main compares the live repository to the inventory: a new folder under `engineering/` must not turn main red. The gaps are a report (UNKNOWN), and the enforcement that would turn them into a gate is a placement control (F14), advisory first, after this inventory and after its own PLAN.

## Questions for the CPO, with recommendations

1. **`content` as a third value.** Recommend keep: it records what is not machinery without pretending it is X, and the 8a draft already needed it.
2. **Where it lives.** Recommend `engineering/placement/` (D3: Engineering owns Placement documentation, adapters and evidence). The tool and the data sit together there and are not shipped.
3. **Where the Cases sit (settled by the CPO review).** D3 applies from the start: these Cases are about KAAL's `engineering/`, so they sit in `engineering/placement/02-requirements/F114-engineering-inventory/`, where `engineering/cases/cases.test.mjs` finds every `T<n>.test.mjs`. In the PLAN they are `T<n>.red.mjs` drafts, which that lane does not run, so the PLAN does not turn the Engineering lane red; the DO renames each to `.test.mjs` with the implementation.
4. **Release and Testing folders.** `release-management` (Release) and `testing` (Testing) are classified `content` with those owners; Release and Testing review their lines before the DO is promoted.

## What this Change pins (Cases as `.red.mjs` drafts in `engineering/placement/02-requirements/`, RED until the DO)

- T1885: the census lists, per top-level entry, its files, the files byte-equal to a package or `.kaal` file, and the kinds that consume it, on a fixture; and says its basis is a preliminary folder reference.
- T1886: `--against` lists unlisted and absent entries, says UNKNOWN (exit 2) for either and PASS (exit 0) when every folder is listed, and exits 2 on an unreadable inventory.
- T1887: `engineering/placement/inventory.json` is complete in form: a census date; every entry has a class from the three, an owner, a purpose and who consumes it; an X entry names no destination; an N+1 entry names its source, equal, of and missing, and says its provenance is `candidate` or `verified`, a verified one naming its revision and what deployed it. It pins no count of Core files and no number of N+1 entries: the 29 Nov figures are dated evidence in the inventory, and the Case tests the form that stays true.

## Not in this Change

Moving or renaming any folder; a gate or a control on the inventory; the placement controls P1 to P11 (F14); deployment of N or N+1; the layout migrations; a decision about what an X becomes.
