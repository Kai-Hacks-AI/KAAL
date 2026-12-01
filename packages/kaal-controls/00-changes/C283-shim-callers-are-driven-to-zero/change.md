# C283 change

## Reason

The overview of the Controls package listed six runnable scripts as excluded from the published files. They are the six deprecated command-line shims (`judge-mode`, `check-controls`, `evidence`, `find-controls`, `registry`, `flag-status-command`), excluded on purpose: the libraries they stand for under `scripts/lib/` ship, and the Skill text names only those. The package contents are therefore right, and shipping the shims would be wrong. What keeps the shims alive is eight callers that still import them: four in Engineering (`check-run`, `judge-run`, `evidence-run`, `registry-run`), three in Release (`adoption-ready`, `entry-flag`, `verify-triggers`) and one old Case of Release. The Owner's adoption principle (30 Nov) is that every capability resolves its own non-compliance and a Controls ratchet drives it to zero; this Change gives the ratchet its judge.

## PLAN

1. Record F267 (serves I43) and the Cases T2072, T2073 and T2074 (plain `.test.mjs`), enduring and RED now.
   - T2072 holds `references/shim-callers.md`: the judge and its input, the finding `path>shim`, that a shim is never its own caller, the reason `shim-caller`, the two UNKNOWN reasons, that an incomplete scan is never a pass, the ratchet over plain ids that only shrinks, the end at zero (spent, then the shim is deleted), and no capability, record, control or path named.
   - T2073 holds the behaviour of `judgeShimCallers`: static, dynamic and re-export imports and a bare import are callers; the library path, a longer name and a map file are not; findings are sorted and unique; the order of the files changes nothing; one caller importing a shim twice is one finding; an incomplete scan, a missing input, a repeated or empty shim, a malformed file entry and no input are UNKNOWN with no finding.
   - T2074 holds the source and the neighbour: the script imports nothing, reads no file, clock, environment or network, names no capability, record, control or path and has one export; and `judgeRun` judges its findings as plain ids (listed passes, a new caller fails, a removed one is a stale allowance).
   - All three run GREEN against a scratch copy that holds the DO text. Each of these mutations is caught: the suffix import missed, the findings unsorted, the incomplete flag ignored, the library path counted, the reason changed, a dynamic import missed, repeated shims allowed, duplicates kept, an import added to the script, and in the reference the never-a-pass sentence, the finding text, the spent sentence, plain ids and a path named.
2. `planned-red.json` lists T2072 to T2074. No script, workflow, flag or ruleset change in the PLAN.

## DO

Authorized by this PLAN once approved, in its collector: `scripts/shim-callers.mjs` is new (one pure function) and `references/shim-callers.md` is new. The entries of the Cases leave `planned-red.json` as each turns GREEN. Evidence in `change.md`: the package lane GREEN, no existing script changed, and the diff holding Markdown, Change files and the one new script.

## After this Change (not here)

- Engineering and Release hold the eight callers as a baseline in the existing red-list format and each moves its callers to the libraries through Hosting. That is their composition, and a WIRE is theirs and the Owner's.
- The shims are deleted one by one as their last caller goes: `registry` first, by C261 (waiting for Engineering's registry-run), the other five by their own small Changes. When the baseline is empty the ratchet is spent and retired as every ratchet at zero.
- An agent that has installed the package needs a runnable entry that is not a shim: the libraries are called from code, and the command lines were the shims. The non-shim entries, which read through Hosting under Core's script contract (#3582), are planned in the Skill step. This PR does not answer how an agent runs the Skill from the installed package; that answer is that step's.

## The order of the Controls adoption PLANs (aligned with the Owner, 1 Dec)

The CPO's approval of #3626 states the Owner-aligned roadmap, which replaces the order first proposed here:

1. This one: the shim callers judge (no unpublished script is needed by anyone).
2. The runnable entries of the Skill, from the installed package, with no shim.
3. AGENTS.md and CLAUDE.md for the package, and a README that is current.
4. A check that runs the Skill from the installed package.
5. KAAL's own adoption of all seven strategies before publication: Ratchet, Drift, Routing, Assignment, Approve Work, Inspect Work and Dispatch Work, one caller at a time, from `.kaal`. The AID apps are before npmjs. There is no standalone split of the strategies into libraries without a demonstrated need.
6. The independent adoption trial #2933 on a frozen release candidate, which is mandatory before the Owner authorises publication. Nothing here authorises publication.

## Not here

- Any change to the published files: the six shims stay excluded.
- Any change to the callers, a scanner, a baseline file, a lane, a workflow, WIRE, flag, ruleset, promotion or publish.

<<<<<<< HEAD
## DO evidence

`scripts/shim-callers.mjs` (one pure function, no import) and `references/shim-callers.md` are new, and nothing else in the package changed. T2072, T2073 and T2074 are GREEN and leave `planned-red.json`, which is now empty. The package lane is GREEN, and Engineering's placement lane over the tree reports no finding. The diff holds Markdown, Change files and the one new script. The six shims are still unpublished and still in place: they go when their callers have moved.
=======
## Amendment 1: a shim is never its own caller, and the order

The CPO (review of #3635) found that the reference and this PLAN say a shim is never its own caller while no Case verifies it. T2073 now holds it: a shim's own file that imports itself or its path is no finding, a shim's file that imports another shim is a finding, and a file that is no shim still is a finding for the same import. The DO implements the exclusion: a file is skipped for a shim when its path is that shim or ends in a slash and that shim. The order of the adoption PLANs above replaces the one first proposed here, as the CPO asked.
>>>>>>> origin/kaal/controls/shim-callers-zero

## DO evidence after amendment 1

The judge now skips a file for a shim when the file's path is that shim or ends in a slash and that shim, so a shim is never its own caller; T2073 holds it and the loose-suffix and no-exclusion mutants are caught. T2072 to T2074 are GREEN, the package passes, and Engineering's placement lane reports no finding.
