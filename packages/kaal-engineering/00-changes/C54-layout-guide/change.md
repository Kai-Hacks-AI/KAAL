# C54 change

Asked by Kai through the coordinator (29 Nov): plan the reference amendment behind the 2 December work, with red Cases that settle the four open points (root-shipped code to `13-source` and `dist`, the folders the template does not name, the package's own tests, the old-to-new name map), hosting as the pilot, and a rule for references from outside a package so that moves do not break them. The Skill is the guide, so it must be ready before hosting starts. What each package needs is in `/mnt/project-files/engineering/layout-migration-needs.md`.

## The design: one amendment, three tools

**The reference (package-layout.json and .md) settles the four points as data**, so the check and the tools read one source:

1. **Shipped code.** Every package that ships code ships only from `dist`, built from `13-source` and never committed. `13-source` gains the children `lib`, `bin`, `payload`, `templates` and `docs` beside `skill`, `scripts`, `unit-tests` and `workflows`. A `distMap` says where each lands: `skill` to `skills/<name>`, `scripts` to `skills/<name>/scripts`, `lib` to `lib`, `bin` to `bin`, `payload` to `payload`, `templates` to `templates`, `docs` to `docs` (`<name>` is the package folder's name). A package whose manifest (`bin`, `main`, `exports`, `files`) points anywhere but `dist` ships from the root, and the check says so. A package with no build copies; the build is a copy until the source needs more.
2. **Folders and files the template does not name.** `homes` maps each common unnamed folder to where it goes: `lib` and `src` to `13-source/lib`, `bin` to `13-source/bin`, `docs` to `13-source/docs`, `payload` to `13-source/payload`, `templates` to `13-source/templates`, `scripts` to `13-source/scripts`, `skills` to `13-source/skill` (SKILL.md and references) and `13-source/scripts` (its scripts), `test` and `tests` to `13-source/unit-tests`, `plan` to `10-intent`, `11-requirements` and `12-architecture` by what each file says (the owner decides). Root tooling files (`tsconfig*.json`, `.gitignore`, `.gitattributes`, `.npmignore`) are allowed at the root. `capability` and `kaal` are not given a home: what they hold decides it, so the check says "classify by purpose" and the owner decides (payload, templates, docs or something else); they are listed in `classify`. A folder with no home (for example `bench`) is reported as "no home yet", which is a PLAN amendment of the template by its owner, never a guess. `13-source` stays closed: a new kind of child is a template amendment.
3. **A package's own tests.** All tests of the source are `13-source/unit-tests`, including the checks a package ships to run against itself; the Cases that verify intent, requirements, architecture and defects stay in their `test-cases`. A root `test` folder is therefore `13-source/unit-tests`. What Engineering runs about the package from outside (the build, the publisher manifest, the tarball list) belongs to Engineering's own area and not to the package; where a package holds such tooling today, its owner and Engineering place it in the migration Change.
4. **The old names.** `legacy` maps `00-changes` to `01-changes`, `01-intent` to `10-intent`, `02-requirements` to `11-requirements`, `03-architecture` to `12-architecture`, `04-test` to `13-source/unit-tests`, `05-src` to `13-source` and `06-defects` to `15-defects`. The check says "`<old>` is the old name of `<new>`".

**The check (CTL2) guides.** Each finding of an unnamed folder names its home; a legacy folder names its new name; the manifest is read, and a manifest that exists but does not parse makes the verdict UNKNOWN for manifest conformance, never clean (a finding from the files still makes it FAIL). A numbered folder with no legacy name keeps its old finding. The check stays pure, detective and reveals only.

**`layout-moves.mjs` lists the moves** of a package: `{ moves: [{ from, to }], unplaced, conflicts }`, a dry run unless `--apply`, which does the `git mv`s and never overwrites. Files in the old concern folders keep their path below the folder and go into its element folder (`intent`, `requirements`, `architecture`, `defects`), a Case (`T<n>.test.mjs` or `T<n>.red.mjs`) into the concern's `test-cases`; `04-test` goes whole to `13-source/unit-tests`; the contents of `05-src` go child by child to their homes, `skills/<name>/scripts` to `13-source/scripts` and the rest of the skill to `13-source/skill`. The content of `plan`, a file directly in `05-src` (hosting's `AGENTS.md`), and anything with no home, is left in `unplaced` for the owner.

**`check-references.mjs` lists what breaks.** Given a repository and a package, it lists every file outside the package that reaches into it by a path (`packages/<cap>/…` or a relative path through the sibling folder), in code, data and workflow files (not Markdown). Each reference says whether it is development (a file under `packages/`: the product's own development and testing) or operational (any file elsewhere: workflows, `engineering/`, `.kaal/`, which must ultimately use the deployed N in `.kaal` or N+1 in `engineering`, never `packages/`). Imports by the package's name are listed apart as `byName`, informational and never failing: a name import does not establish the deployment boundary, because workspace resolution can still reach `packages/`. The rule it carries: nothing outside a package reaches in by path, and a path a consumer needs becomes an export first. This Change does not implement the deployment migration and does not claim the boundary is resolved by rewriting imports; the operational references it lists are the work list for that migration. An owner runs it before a move and after; it is detective and pure like CTL2.

## The pilot

Hosting is first and already builds `dist`. Its migration Change, planned by Hosting with Engineering consulting, runs `layout-moves.mjs` (dry run, then apply), `check-layout.mjs` and `check-references.mjs`, and Hosting's Cases move with their assertions unchanged. This Change shows the guide on a hosting-shaped fixture (T1873) and the dry run on the real hosting tree as evidence at the DO, not as a Case, since it changes when Hosting migrates. If hosting finds something the guide missed, that is a PLAN amendment here before the second package starts.

## Design questions, with recommendations

1. **Every package supports `dist`, even if the build is a copy.** CPO supports; the reasoning: one rule, no exception for packages that ship from the root today (foundation, guard, testing, controls), and it is what the reference already says. The cost is a build step in CI for four packages.
2. **Build and publisher tooling inside a package** (hosting's `04-test/engineering-check`). CPO: move consumer-specific publisher tooling outside the package; Engineering takes it out in the pilot, since it is Engineering's check of the package.
3. **`plan`** (foundation 12 files, core 53, testing 133). CPO: split by content. The owner splits it into intent, requirements and architecture, as part of that package's Change, since it is content and a tool cannot read what a file says.
4. **`capability` and `kaal`.** Decided by the CPO review: classified by their actual purpose before they are treated as payload; the check does not guess.

## What this Change pins (Cases, plain `.test.mjs`, RED until the DO)

- T1870: the reference carries the settled points as data (`13-source` children, `distMap`, root tooling names, `homes`, `legacy`).
- T1871: the check names a home for each unnamed folder, the new name for each legacy folder, accepts root tooling files, and says "no home yet" where there is none.
- T1872: the check reads the manifest: a package that ships from the root is a finding, a built one is not, an unparseable manifest is UNKNOWN (exit 2) and never clean.
- T1873: `layout-moves.mjs` on a hosting-shaped fixture lists the moves, changes nothing as a dry run, applies them without overwriting, and leaves the check with no "does not have" finding.
- T1874: `check-references.mjs` lists the files that reach into a package by path, ignores the package's own files and Markdown, says development or operational for each reference, lists imports by name apart without failing on them, and exits 1 when it finds a path reference.

## Amendment from the pilot (29 Nov): three homes hosting needed

Hosting's PLAN (hosting/C217) found three things the guide did not place. `13-source` gains two more children: `build` (the package's own build, never shipped, so no `distMap` entry) and `kaal` (the capability definition Core reads, shipped to `kaal` so Core's read path is unchanged). `distMap` gains `kaal` to `kaal` and `AGENTS.md` to `AGENTS.md`: a file `13-source/AGENTS.md` is the source of `dist/AGENTS.md`, and `layout-moves` routes `05-src/AGENTS.md` there. A `kaal` folder at the root is still listed unplaced, since another package's may hold something else. The three Cases it touches (T1870, T1223, T1873) are RED PLAN Cases not yet in main, so they are edited in place.

## Cases this Change amends (a Case change is a PLAN amendment)

- T1875 (added by this amendment, found on real data when the tools ran on hosting): the two tools print their whole answer however long it is. Against the first DO, which ended with `process.exit` after a large write, it is RED: hosting's 146 KB answer was cut at 64 KB on a pipe and was not valid JSON.
- The fixtures of F91 and of eleven older layout Cases (T1230, T1231, T1232, T1234, T1243, T1245, T1331, T1332, T1333, T1334, T1335) wrote a placeholder `package.json`; they now write `{}`, because an unparseable manifest is UNKNOWN. Set-up only, assertions unchanged, GREEN before and after.
- T1381 (F91) pinned the exact text of the finding for an unnamed folder; it now requires the same words at the start of the one finding, so the finding can add where the folder goes. It stays GREEN before and after.
- T1223 (F47) pins the children of `13-source`: it now lists the seven new ones (the five of the first PLAN, then `build` and `kaal`). RED until the DO.
- T1177 (N19) and T1227 (N20) pin the Skill to one script: they now pin the check and its two tools (`check-references.mjs`, `layout-moves.mjs`). RED until the DO.

Each Case was proven satisfiable with a scratch implementation (the whole engineering lane, 94 Cases, passed with it); the scratch is removed and the DO writes the real one.

## Not in this Change

Any migration of any package, including hosting's; the build step of any package; a change to the layout of `engineering/` or `.kaal/`; any WIRE, ruleset or required check; publication.
