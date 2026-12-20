---
id: CHG46
guid: 744e57bd-8928-46b9-9c05-1a244ec94f47
---

# PLAN - GitHub has one home in Engineering, legacy goes to legacy, and .github reaches into nothing in engineering/

## Why

The Owner (12-11): GitHub workflows are an Engineering concern and need a stable home (context, wiring, and the shared code that justifies shared scripts); the legacy files in `engineering/github/` belong in `legacy/`; and an installed `.github/` workflow that reaches into `engineering/` at runtime is "not good". Today the sources sit in `engineering/.kaal/wiring/` (23 files), 14 legacy guard-lane files occupy `engineering/github/`, and the four installed workflows call `engineering/.kaal/wiring/workflows/*.sh` while running.

## From

- `engineering/github/`: 14 legacy files (branching, lineage, promotion-source, change-isolation, `.red.mjs`), still named by `.kaal/config/guard/*.md` and `SECURITY.md`.
- `engineering/.kaal/wiring/{workflows,config}`: the workflow sources, six shared scripts, the standard, three permanent Cases and three conf sources; `engineering/.kaal/config/rulesets/` holds one ruleset.
- `.github/workflows/kaal-{hosts,releases,guides,publishing}.yml` run `engineering/.kaal/wiring/workflows/{packages-tool,pick-line,planned-check,route-line,route-source}.sh`, and read `engineering/.kaal/config/publishing.json` and `engineering/.kaal/ci/*`.

## To

Two homes were weighed; both are organised by topic (`workflows`, `scripts`, `config`, `rulesets`, more where a topic justifies it):

```
Option A: engineering/github/                 Option B (recommended): engineering/13-source/github/
├── workflows/                                ├── workflows/   nine sources, standard.md, their Cases
├── scripts/                                  ├── scripts/     six shared scripts and planned-check's Case
├── config/                                   ├── config/      three conf sources
└── rulesets/                                 └── rulesets/    publishing-immutability.json
```

**Recommendation: Option B.** It is the standard package shape the Owner describes: a source folder (`13-source`) with the topic inside, deployed by WIRE from there into `.github/` and the rulesets. Engineering already carries `14-operations` and `20-learnings` at its root, so `13-source` completes the same layout; other Engineering topics later sit beside `github` in it. It also leaves `engineering/github/` empty after the legacy move, so there is no name left over from the retired lane. Option A is shorter and equally clean but is a one-off shape. The one judgment call: `13-source` in a package is built into `dist`, here nothing is built and the deployment is the WIRE copy; the Owner chooses.

The target tree (Option B):

```
engineering/
├── 13-source/
│   └── github/
│       ├── workflows/   github, github-codeql, github-dependency-review, kaal-engineering, kaal-guides, kaal-hosts, kaal-publishing, kaal-releases, kaal-tests, standard.md, standard / github / kaal-hosts Cases
│       ├── scripts/     impact.sh pick-line.sh planned-check.sh route-line.sh route-source.sh packages-tool.sh, planned-check Case
│       ├── config/      release.github.conf changes.github.conf engineering.github.conf
│       └── rulesets/    publishing-immutability.json
├── 14-operations/  20-learnings/                    (as today)
└── .kaal/config/engineering.conf                    standard = engineering/13-source/github/workflows
legacy/
└── engineering-github/                              the 14 legacy files, content unchanged
.github/
└── scripts/                                         byte copies of the six scripts, delivered by WIRE
```

1. **Legacy out.** The 14 files of `engineering/github/` move unchanged to `legacy/engineering-github/`. Every live reference follows (`.kaal/config/guard/*.md` commands and trusted paths, `SECURITY.md`); history documents (completed Plans, MOVE.md) are not amended.
2. **Home in, by copy: no intermediate state of main breaks an installed workflow** (CPO: operational continuity at every state). The workflow sources, standard, Cases, conf sources and the one ruleset **move** to the new home with `git mv`, content unchanged except path strings; the Cases move with their sources and change only their path constants, so their coverage is identical (stated here, so the DO needs no amendment). `engineering.conf` points at the new standard folder. **The six scripts are copied, not moved:** until the installed workflows have switched, `engineering/.kaal/wiring/workflows/` keeps exactly the six scripts, byte-identical to the new home (GAP2 checks the copy has not drifted), because the four installed workflows still run them from there. The copies in the old path are retired by a follow-up Change after W5 (step 6), never by this one. The ruleset file is called by no installed workflow, so it simply moves. The CHG39 Case TC621 reads `engineering/.kaal/config/rulesets/code-scanning.json`, a file the ruleset step has not written yet; that step writes it into the new `rulesets/` and TC621's path follows, which needs an explicit Owner request for an amendment of a completed Change and is raised then.
3. **The reach-in goes away: the shared scripts are wired into `.github/scripts/` beside the workflows** (recommended; `.github/scripts/` already holds `bind-group.sh`). The workflow sources call `.github/scripts/<name>` and nothing else under `scripts`. Why this and not capability commands: the six scripts are Engineering's own glue (row text, summaries, result JSON, the `from main` discipline), not capability behaviour, and a command in HOSTS, RELEASES or PACKAGES would need four supplier Changes and their readiness first; Engineering owns orchestration and the harness. A wired file is byte-identical to its source on main (`verify standard wire`), changes only through a `wire/*` PR (the required `route`), and a workflow still runs it from the main checkout as before, so a pull request cannot change the checker that judges it. A capability command can replace one script later, one Change each.
4. **Data reaches** (`engineering/.kaal/config/publishing.json`, `engineering/.kaal/ci/*`) are named and left for a follow-up Change: GAP3 allows exactly these and nothing else.
5. **Delivery.** DO, ACT and promotion carry everything under `engineering/` and `legacy/`; at every point the installed workflows keep running the scripts in their old path. Then the WIREs, each with the Owner's go on its exact PR, in this order: (W1) the six scripts into `.github/scripts/` in one WIRE (nothing calls them yet, so nothing needs measuring), then one WIRE per installed workflow that switches its calls to `.github/scripts/`: (W2) `kaal-hosts`, (W3) `kaal-releases`, (W4) `kaal-guides` (folded into the CHG23 re-plan's WIRE if that lands first), (W5) `kaal-publishing`. The CHG39 WIREs (`github.yml` and the rest) copy from the new home after W1. The two CHG45 conf WIREs are already live (`release.conf`, `changes.conf`): their sources move with identical content, so no WIRE repeats. No ruleset or required-check change.
6. **Retirement is its own Change, CHG46's follow-up, planned only after W5 is merged:** it removes the six old scripts and the empty `engineering/.kaal/wiring`, with a block Case that no installed workflow on main names an `engineering/` script path (read from main, so UNKNOWN or RED until all four have switched).

## Because

A stable home gives Engineering GitHub context the same shape as any other package, one place to wire from, and one place that shows what is shared by every workflow. A `.github` file reaching into `engineering/` is replaced by a file that is itself wired, so `.github` stands on what it holds.

## Test Cases

[TC634](gaps/GAP1-legacy-is-in-legacy.case.test.ts) verifies [GAP1](gaps/GAP1-legacy-is-in-legacy.md). [TC635](gaps/GAP2-github-has-one-home-in-engineering.case.test.ts) verifies [GAP2](gaps/GAP2-github-has-one-home-in-engineering.md). [TC636](gaps/GAP3-workflows-call-wired-scripts-only.case.test.ts) verifies [GAP3](gaps/GAP3-workflows-call-wired-scripts-only.md). All RED today.

## Out of scope

Any WIRE, ruleset or required-check change (the ruleset file only moves); removing the old script copies (the follow-up Change); the data reaches (`publishing.json`, `ci/*`); turning any script into a capability command; CHG23 and every other workflow Change (they start from the new home); amending completed Plans.

## Amendment 1 (the Change Cases of earlier Changes follow the move)

Found while preparing the DO: 40 Case files under `engineering/.kaal/02-changes/` of earlier Changes (listed by Change below) read a source at its old path (`engineering/.kaal/wiring/...` or `engineering/.kaal/config/rulesets/...`). Moving the sources would break them for no reason of their own. The DO therefore changes in those files **only the path constants** to the new home; no assertion, expectation or Test Case is added, removed or weakened.

- CHG3: 1 file
- CHG4: 1 file
- CHG5: 1 file
- CHG8: 1 file
- CHG12: 1 file
- CHG14: 1 file
- CHG15: 1 file
- CHG16: 1 file
- CHG17: 1 file
- CHG19: 2 files
- CHG20: 1 file
- CHG21: 1 file
- CHG26: 1 file
- CHG27: 1 file
- CHG28: 1 file
- CHG29: 2 files
- CHG30: 2 files
- CHG31: 2 files
- CHG32: 1 file
- CHG33: 2 files
- CHG34: 3 files
- CHG36: 1 file
- CHG37: 1 file
- CHG39: 6 files
- CHG41: 2 files
- CHG45: 2 files

How it is shown: each of the 40 files is run before the move (on the collector as it stands) and after it, and the pass and fail counts per file are identical. A file that fails before for its own reason (legacy, or TC621 RED by plan) fails after in the same way; none turns GREEN or RED because of the move. The before-counts are recorded in the DO's description. The path string in `engineering/.kaal/ci/dedicated-verification.json` follows as well (data, not a Case).

The completed Plans of those Changes are not amended: this Change, still open, states the follow-up.

## Amendment 2 (the data reaches named in full, and one regular expression)

Found while making the DO's Cases GREEN. The reaches into `engineering/` that stay are not two but five, all data or Engineering's own sources, none a script: `engineering/.kaal/config/publishing.json`, `engineering/.kaal/ci/*`, **`engineering/.kaal/config/dependency-review.json`** (the dependency policy `github-dependency-review.yml` reads, CHG39), **`engineering/.kaal/config/engineering.conf`** (read from the main checkout by `kaal-engineering.yml` to find the standard) and **`engineering/13-source/github/workflows/`** (the sources the `KAAL Engineering` rows read to check them). GAP3's list of allowed reaches names exactly these five; anything else, scripts above all, still fails. A call-free mention of a script's name inside an echoed message is reworded in the source (the DO), not allowed by the Case.

TC634 matched a legacy path with its sentence-ending full stop (`lineage.ts.`); the expression ends the name on a letter, digit, underscore or hyphen. Nothing else in TC634, TC635 or TC636 changes, and no Case is weakened: GAP3 stays strict on scripts.
