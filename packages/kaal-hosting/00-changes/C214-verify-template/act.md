# C214 ACT: retrospective (4L)

Written by the agent that carried the Change.

## Liked

- The judge is one small pure function that takes its expected text from `renderTemplate` and its validity from `validateDeclaration`, so the bytes and the format still have one definition, and a Case fails if the judge and `checkTemplates` ever disagree.
- Stable finding names (`differs:do.md`, `unpaired:missing:sync.md`) and a kind that says which findings a ratchet may allow, with the judge knowing nothing of ratchets, a census, a baseline, a flag or a mode. Controls could say what it needed in four lines because the judge asked for nothing from it.
- Kai's two rulings kept Hosting inside its own promise: the control judges only the generator's output, stacks beside `verify Body` and `verify Declarations`, and adopts none of its consumers' logic.
- "Nothing is paired" is UNKNOWN and still lists every unpaired item, so a complete census of seven unpaired templates is possible at adoption.

## Learned

- A Case belongs to a place. Cases in `04-test/package-check/` ship and run on the installed package, where `05-src` and the repository do not exist. A Case that reads sources or repository files is an outer test in `04-test/engineering-check/plan/`. The first DO put T1854 and T1856 in the wrong place; it failed Hosting (Linux), was closed, and the move needed its own PLAN amendment (#3236) before the DO was raised again.
- My machine runs Node 22, where the installed-package run fails first for known reasons, so it hid a failure that CI on Node 24 showed. When a Case touches anything outside the shipped package, ask where it will run before delivering it.
- A hold of the CPO found a real inconsistency: an UNKNOWN answer that empties the findings erases the very items a census needs. Say in the Case what an UNKNOWN keeps.
- CodeQL flags a one-occurrence `replace("\n", ...)` and a host name in an `includes` check, even in a test; use an edit that does not look like an escape and patterns for what must not appear.
- A promotion's SYNC moves the collector under an open PLAN amendment, so the branch is behind; merging the collector into the head was the whole fix.
- Shared-branch sequencing again: close the DO, push the amendment on top of the collector, record the closed DO as a merge ancestor (`-s ours`), and re-apply the DO after the squash.

## Lacked

- A real run of the control on `main`: the declarations of Change and Release are still on collectors, so the judge has nothing real to pair and would say UNKNOWN there.
- The census and the baseline, which need Controls' C185 on `main`.
- A way to run the installed-package loop on Node 24 locally.

## Longed For

- Engineering's adapter that reads the committed templates and the declarations from base (a revision's bytes, never the working tree) and gives them to the judge.
- `verify Declarations`, so the unpaired set has an owner and the ratchet can retire at zero.

## Follow-ups

- Hosting's adopting Change: the forced census of today's unpaired templates and types with Controls' C185 (`judgeCensus`, `chooseReference`), the baseline file named in the record's `baseline-source` and its first history line, after C185 is on `main`. Controls reviews it.
- Engineering's adaptation (facts from a revision, declarations from base), Release's station, and the flag entry in a mode, each its own Change and the Owner's go; the flip is Kai's.
- Next controls of Change's order (`verify Declarations`, `verify Raise` and the rest) are their own Changes and their owners'.
- No adapter, flag, WIRE, ruleset, activation, baseline or publication is authorized by this Change.
