# C264 change

## Reason

A capability that is distributed alone must work alone, and the manifest shows only part of what ties it to the others. Architecture's plan (capability autonomy, follow-up 2) asks Controls for the narrow B2: a pure judge for the actual dependencies between capabilities. The Owner (1 Dec) supports the narrow revival and adds that not every autonomy judgement is a ratchet: existing violations fit one, while independent usability, behavioural acceptance and interface compliance may need other strategies from Controls' model.

## PLAN

1. Record the intent I67, the Requirement F264 and the Cases T2037, T2038 and T2039 (plain `.test.mjs`), enduring and RED now.
   - T2037 holds `references/dependencies.md`: the routes, the judge and its input, the scanner being the caller's, a library never a finding, both capabilities named, the two UNKNOWN reasons, an incomplete scan never a pass, the ratchet over plain ids that only shrinks, and no capability, record, control or path named.
   - T2038 holds the behaviour of `judgeDependencies`: allowed targets, libraries and self routes are no finding; each forbidden route is a sorted unique `from>to:via` finding with FAIL and `dependency`, so two routes between one pair are two findings and an identical route twice is one; the order of routes and a frozen input change nothing; an incomplete scan, a missing list, a route from a non-capability, an empty target, an allowed name that is no capability, a repeated capability and no input are UNKNOWN with no finding.
   - T2039 holds the source and the neighbour: the script imports nothing, reads no file, clock, environment or network, names no capability, record, control or path and has one export; and `judgeRun` judges its findings as plain ids (listed passes, a second route between a listed pair is a new finding and fails, removed is a stale allowance).
   - All three run GREEN against a scratch copy that holds the DO text. Each of these mutations is caught: an allowed target counted, the findings unsorted, a self route counted, the incomplete flag ignored, a library counted, a route from a non-capability accepted, a finding that names one capability or drops the route, either reason changed, and in the reference the never-a-pass sentence, both capabilities and the route, the second-route sentence, `via` as a stable name, the library sentence, plain ids and shrink-only changed.
2. `00-changes/C264-.../planned-red.json` (schema `kaal-change/planned-red@1`, `{ id, reference }`, `reference: controls/C264`) lists T2037 to T2039; No script, workflow, flag or ruleset change in the PLAN.

## Finding granularity

The CPO asked (review of #3547) that further forbidden routes between an already listed pair cannot silently worsen coupling. The finding is therefore one for each route, `from>to:via`, where `via` is the scanner's own stable name for the route (the specifier or path, never a line number). The cost is a longer baseline; the benefit is that accepting a pair accepts only the routes that exist now. If a scanner cannot give a stable `via`, the scan is incomplete and the judge is UNKNOWN for it, never a coarser finding.

## Strategy

Level 1 is a detective control with a ratchet strategy: today's violations are the baseline and may only shrink, using the existing judges and the existing list format. The judge adds only the finding of the routes. Other levels are not decided here and need not be ratchets: independent use is a proof on a packed artifact, interface compliance may be preventive or trusted-steps, and usability is a trial. They are separate PLANs that pick their own strategy from the model.

## DO

Authorized by this PLAN once approved, in the collector `kaal/controls/dependencies`: `scripts/dependencies.mjs` is new (one pure function) and `references/dependencies.md` is new. The entries of the Cases leave `planned-red.json` as each turns GREEN. Evidence in `change.md`: the package lane GREEN, no existing script changed, and the diff holding Markdown, Change files and the one new script.

## Not here

- The scanner that finds the routes, the baseline of today's violations, any composition, lane, workflow, WIRE, flag, ruleset or promotion (Engineering, Release and the Owner).
- Hosting's and Foundation's responsibility judgements, independent use, interface compliance and agent usability.
- Removing any existing violation (each package owner).

## Order

Independent of the delivery chain. Nothing here blocks a promotion or a publish.

## DO evidence

`scripts/dependencies.mjs` (one pure function, no import) and `references/dependencies.md` are new, and nothing else in the package changed. T2037, T2038 and T2039 are GREEN and leave `planned-red.json`, which is now empty. The package lane is GREEN, and Engineering's placement lane over the tree reports no finding. The diff holds Markdown, Change files and the one new script.
