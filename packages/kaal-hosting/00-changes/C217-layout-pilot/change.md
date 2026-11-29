# C217 change

## From

Hosting is on the old numbering. The Owner's layout is decided and Engineering has the guidance and the tools, but no package has moved, so nobody knows that the guidance holds on a real package, with real tests, a real build and real consumers. Hosting is the one every other product imports, so it is the right pilot, and also the one where a mistake costs most.

## To

1. **The moves, by the tool and nothing by hand.** The DO runs `layout-moves --apply` (`git mv`, never overwrites) on `packages/kaal-hosting`, and places the unplaced by hand as decided below. `00-changes` becomes `01-changes`; `01-intent` to `10-intent/intent`; `02-requirements` to `11-requirements/requirements`; `03-architecture` to `12-architecture/architecture`; `05-src/skills/kaal-hosting` to `13-source/skill` and `13-source/scripts`; `04-test/package-check` and `04-test/boundary-check` to `13-source/unit-tests`; `06-defects` to `15-defects/defects`. `moves.json` is the list and the count (258, 0 conflicts); the DO regenerates it from its base before the first move, because the collector will have moved. (hosting/F123)
2. **Nothing lost, nothing changed.** Every moved file lands once at its place with the same bytes, except the files that name a path of their own (a test reaching `../..`, the build, `package.json` scripts, `tsconfig.json`), which change only their path expressions and are listed in `do-record.md`. No Case is added, removed, renamed or weakened; its assertions are read from the same text. (hosting/F124)
3. **The shipped package is the same.** `dist` built after the move is byte for byte the `dist` built before it: same files, same bytes, same `main`, `bin`, `exports`, `files`. The build reads the new folders and writes the old `dist` layout; consumers see no change and no version bump is needed. (hosting/F125)
4. **Tooling outside the product.** Whatever Engineering runs about Hosting from outside (the build, the publisher manifest and release checks, the outer tests that read sources and the repository) is KAAL-specific and does not ship. The DO places it as Question 1 is answered and does not change what it checks. The package's own tests (`package-check`) stay with it, in `13-source/unit-tests`, and run on the installed package as today.
5. **What the migration reaches outside the package: nothing live.** Of the 2799 references, only three files outside the package name a path that moves, and all three are history: `engineering/change-isolation/transitions.json` (past transitions), `engineering/release-management/05-src/pull-promotion/evidence/collector-files.json` (the files of each collector as read on 13 November, which Release's `pull/T14` reads) and one Change record of Release. They are not edited. The four references in `sync-act.yml` (the installed delivery workflow's source) name `packages/kaal-hosting` and `dist/skills/kaal-hosting/scripts/index.js`, which do not move, so no workflow changes and no WIRE follows. The lane and plan data and every consumer import `@kaihacksai/kaal-hosting` by name through the workspace link. If `pull/T14` fails when the paths move, Release changes what it reads in its own Change; the record is not rewritten. The DO lists the check (`check-references` before and after). (Release, 29 November.)
6. **The Skill is judged on real data.** The DO records what the guidance got right and wrong on a real package: the tools' output before and after, anything unplaced, any rule that needed an amendment, and the cost. That record is the input to the five migrations after this one. (hosting/N15)
7. **STRATEGY.md for kaal-hosting (CPO D6, F7) is not in this Change.** It is its own backlog item, so this migration stays a move.

## Decisions for the owners (questions below)

The four unplaced paths and the outer tooling have no home in the template yet. This PLAN recommends and asks; the DO does not guess, because a folder with no home is an amendment of the template (Engineering's), never a guess.

## Because

Kai's order and the CPO's decisions: layout migration is per package, with the Skill as the guide, before npmjs. Doing the package everyone imports first, as a pure move with a byte-identical `dist`, shows at once whether the guidance is enough. The risk of this Change is not the move but the consumers that name a path; the baseline counts them and Item 5 names who edits each.

## FAR (because of Features we have to Accept Regression)

1. Regression: all Cases of Hosting (T1 to T1858) stay GREEN and keep their assertions; the whole `test:publisher` script passes on the new paths; `dist` is byte-identical (hosting/T1878 pins it).
2. Accept list: none.
3. Feature Cases. Executable drafts in this folder, `layout-pilot.red.mjs`; the DO makes them delivered Cases **unchanged**, except for the path expressions it lists.
   - hosting/T1876 (RED today, and on this base because the tool is not on `main` yet: it is RED for that reason until engineering/C54 promotes and a SYNC brings it, then for the right one, the old folders): `check-layout` on `packages/kaal-hosting`, with Engineering's template, says PASS: no old folder, none missing, none too much, and `kaal` placed. (hosting/F123)
   - hosting/T1877 (RED today): every move in `moves.json` has landed: its source is gone, its target holds the same git blob, except the files that `do-record.md` lists as path edits, and no tracked file of the package is left unaccounted. (hosting/F124)
   - hosting/T1878 (GREEN today, must stay): `dist` built from the tree equals `dist` built from the recorded base revision, in file list and bytes, and `package.json` still ships only `dist`. It is a guard of the move and goes into Hosting's Cases at the DO. (hosting/F125)

## Not in this Change

Any DO before engineering/C54 (#3260) has promoted, because the move tool is that Change's. Any edit of a workflow, ruleset, flag or Wiring. A version bump, a publication or a change of any export. STRATEGY.md for Hosting. The migration of the other five packages. Moving `.kaal/changes` records (Change's F10). Any change of what `build.mjs`, the publisher manifest or the release checks judge.

## Questions

For Engineering (owner of the layout template), recommended answers in italics:

1. **Outer tooling.** Where do `04-test/engineering-check` (`build.mjs`, `plan`, `publisher`) go? *The build, which makes `dist`, stays with the package as `13-source` machinery or root tooling; the `plan` outer tests and the publisher tooling, which read the repository and Hosting's sources, go to `engineering/hosting/` as KAAL's Cases and tooling (D3), and keep their names.* The migration needs the answer before the DO; any answer moves the same files by the same tool.
2. **`05-src/AGENTS.md`**, which becomes `dist/AGENTS.md` (the Agent level above the Skill). *Add `AGENTS.md` as a machinery child of `13-source` with `distMap` to `AGENTS.md`.*
3. **`kaal/`** holds `Hosting.md` (Hosting's registry node, which Core reads at `dist/kaal/Hosting.md`) and two pages about registering with Core (`README.md`, `register.md`). By purpose, not by name: the node is the capability's registry entry (D10: the capability owns its entry), and the pages are guidance for a consumer. *Template: `13-source/kaal` (the node) with `distMap` `kaal` to `kaal`, so Core's read path does not change; the two pages go to `13-source/docs`.* Core is consulted because it reads that path, and it is not a mandatory dependency (D12), so nothing is renamed.
4. **`06-defects`** holds Case drafts and scripts beside the defect pages (22 files). *The tool puts them under `15-defects/defects`; Hosting keeps them together there. Say if the Case files belong in `15-defects/test-cases`.*

Answered by Release (29 November): the 310 references need no edit; 308 sit in a history record that must not be rewritten, one in a Change record and four name paths that do not move. Release reviews anything Hosting changes there, and if `pull/T14` fails after the move, Release changes what it reads.

## DO

Not authorized by this PLAN until engineering/C54 has promoted and the questions are answered. Then: regenerate `moves.json` from the DO's base, run the tool with `--apply`, place the unplaced as answered, update the path expressions (listed in `do-record.md`), `build.mjs` and the `package.json` scripts, turn T1876 to T1878 into delivered Cases, record what the guidance got right and wrong (N16), and prove `dist` unchanged.

## ACT

The retrospective, in the ACT template's chapters, after the DO.
