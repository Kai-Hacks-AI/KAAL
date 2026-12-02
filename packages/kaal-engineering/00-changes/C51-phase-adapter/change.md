# C51 change

Handed over by Change through the coordinator (28 Nov), with the Owner's go: plan the Engineering part of C270. Rule F93 of the amended C270 PLAN is the cut. Testing supplies facts only (the Case states per commit) and depends on no control or ratchet; the controls libraries (Controls) supply the mechanism, reused unchanged; Change owns the rules and the eight judges; Engineering owns the KAAL adaptation that joins them. The whole is advisory (detective, reported, never blocking).

## The design: three parts

1. **The facts of a pull request** (`13-source/controls/phase-facts.mjs`, and a command `gather-commit-facts.mjs --repo <dir> --base <sha> --head <sha> --observed <file> [--source <file>]`). The commits are the pull request's own, in order: those of `base..head`, where `base` is the current tip of the branch the pull request goes into, so the commits that branch already holds are not judged (C270 F87). Each commit is `{ id, parents, changed, before: { cases }, after: { cases } }` as C270 F80 says.
   - `changed` is `{ path, status, role, origin }` against the first parent. `role` is `case` for a file named `T<n>.red.mjs` or `T<n>.test.mjs` (Testing's own rule for a Case file), `implementation` for a path under a prefix the adopter declares in the `--source` file, and `record` for the rest. With no declaration the role of a non-Case path is `UNKNOWN`, never `record` (F80: a role the adopter cannot give is UNKNOWN).
   - `origin` is `own` for a path the pull request itself changed and `inherited` for a path a merge brought in from a parent outside the pull request's commits (the branch it goes into). A path of a merge that equals neither parent is the author's conflict resolution and is `own`.
   - `before.cases` and `after.cases` are `{ '<id>': { verdict, digest } }`. The verdict is read from Testing's observation of that revision, given as data (`--observed`, a file `{ "<sha>": { "<id>": "GREEN|RED|UNKNOWN" } }` that a station writes with Testing's `observe`); a revision with no observation, or a Case the observation lacks, is `UNKNOWN`. The digest is a hash of the Case's text in which only a reference to a Case file (`T<n>.red.mjs` or `T<n>.test.mjs`) reads `.red` and `.test` as one suffix, so a delivery rename of the Case, or of a sibling Case it names, changes nothing. A reference to any other file (a helper, a fixture, an implementation file) keeps its suffix, so changing which file a Case imports changes the digest, and so does any other edit. The Case files of a revision and their ids are read through Testing's `readCase`, a consumer using Testing's own reading.
2. **The entries** (`13-source/controls/run-<name>.mjs`, eight): `limit-plan`, `observe-plan-red`, `hold-plan-verdicts`, `limit-do-turn`, `hold-do-green`, `freeze-do-cases`, `place-refactor` and `show-refactor-scope`. Each reads a facts file, runs the judge of Change (change/CTL3 to CTL9) through the controls library's `runControl`, reads the mode from the flag in `flags.json` (the file named by `KAAL_FLAGS`) and never from a variable, prints the answer, exits 0 when detective and non-zero only when the flag says preventing, and answers UNKNOWN on a fact it cannot read. These are T7008 and T7011 of C270, moved.
3. **The cut** (C270 F93), pinned as a Case: no module of Testing imports a control, a ratchet or a judge; no entry or judge imports Testing; the facts travel as data.

## Provisional (CPO hold, 29 Nov)

C270's product contract is still on HOLD, so this PLAN cements none of its unsettled assumptions. It rests only on the shape of the facts (F80), the cut (F93) and the judge names the C270 PLAN carries today. Where C270 changes, this PLAN is amended to follow, and both PLANs are reconciled after npmjs. This PLAN authorizes no DO and no activation.

## What this Change does not do

- It does not write a judge, a rule or a control record: those are Change's (C270). The entries import the judges Change delivers, so the DO of this Change comes after the DO of C270. If the judge names Change delivers differ from the ones the entries expect, the difference is a PLAN amendment here, not a guess.
- It runs no Case at a commit: Testing's `observe` is run by a station, which is Release's, and its result is the `--observed` file. No workflow, station, job, flag entry or WIRE is added; preventing is a later Owner go after the delivery.
- It does not change Testing, the controls libraries, the flag file format or `flags.json`. An entry with no flag entry runs detective.

## Design questions, with recommendations

1. **Where does the observation per commit come from?** Recommend a station runs Testing's `observe` once per commit of the pull request and writes the `--observed` file; this Change reads it and does not run Cases. Release owns the station, after the delivery.
2. **The entry for CTL10, show Refactor Scope** (CPO hold, 29 Nov). It is here, T1782: it reads `{ refactor, proposal: { promise, improvement, scope }, commits }` from a facts file, reports each `out-of-scope` path and never blocks; a missing promise, improvement or scope is UNKNOWN. How the proposal reaches the facts file (the Change record's frontmatter, or a declaration beside it) and where the report goes is C270's open question 7, so the entry takes the proposal as given and decides neither. It adds no reporting path of its own.
3. **The digest.** C270's question 3 asks whether Testing should own it. Recommend it stays here until Testing asks, since it is a hash of text and decides nothing. Its normalization is as narrow as the delivery rename needs (CPO hold): only the suffix of a Case-file reference, and T1781 pins that a substantive edit is never concealed by it.
4. **The declaration of source.** Recommend a small JSON file (`{ "implementation": ["packages/…/lib/", …] }`) kept beside the flags, read from the base. Its place is Release's call; this Change takes the file path as an argument.

## What this Change pins (Cases, plain `.test.mjs`, RED until the DO)

The Cases build a throwaway Git repository with the real `git`, need no network and no model, and give the observation as data.

- T1774: the facts of the commits of a pull request: its own commits in order, with parents, the changed paths with status, role and origin, and the role UNKNOWN when no source is declared.
- T1775: a merge: a path a merge brings from the branch it goes into is inherited, a conflict resolution is own.
- T1776: the Case states per commit: verdicts from the observation, a delivery rename leaves the digest, an edit changes it, a missing observation is UNKNOWN and never GREEN.
- T1781: the digest cannot conceal an edit: changing which non-Case file a Case imports, or editing a line next to a rename, changes the digest; a rename of a sibling Case's reference does not.
- T1782: the entry of show Refactor Scope: it reports an out-of-scope path, never blocks, and answers UNKNOWN on an unreadable fact or a proposal without a scope.
- T1777: the six commit entries (T7008 of C270, moved): detective through the controls library, flag from the flags file only, UNKNOWN on an unreadable fact.
- T1778: the entry of place Refactor (T7011 of C270, moved).
- T2157: Git stays behind Hosting (amendment 2): the facts module, the gatherer and the eight entries run no process and name no Git command, and read through Hosting.
- T1779: the cut of F93: the eight entries exist, Testing imports no control or ratchet, and no entry or judge imports Testing.

## Amendment 2 (CPO, 2 Dec): Git mechanics belong to Hosting

The CPO asked to reconcile this PLAN with the eight judges of C270 (#3117) and to respect Hosting's ownership of Git mechanics, Engineering owning the adaptation.

- **Eight judges.** The eight entries (the six commit entries, `place-refactor`, `show-refactor-scope`) already match the eight judges of C270, change/CTL3 to CTL10, since the 29 Nov amendment; the pull request description that spoke of seven entries was out of date and is corrected. T1777 (six entries), T1778 (place-refactor) and T1782 (show-refactor-scope) cover them, T1779 pins the cut.
- **Git through Hosting.** `gather-commit-facts.mjs` and `phase-facts.mjs` start no process and name no Git command. They read revisions only through Hosting (`revision`, `readRevision`, today's exports of kaal-hosting) and Engineering adapts what Hosting returns into the facts of F80: the trees of a commit and of its parent give `changed`, status, role and origin; the Case states come from Testing's observation given as data. The Cases of the fixture keep building a throwaway repository with the real `git`: that is test setup, not a module of the adaptation.
- **A dependency on Hosting, stated and not hidden.** Hosting offers no commit-range facility today (the commits of `base..head` with their parents and order). This PLAN adds none and does not reach around Hosting; the DO needs that facility from a Hosting Change. Until it exists the gatherer answers UNKNOWN for the commit list, never a guess, and the DO of this Change waits for it as well as for the C270 DO. Hosting is asked to plan that facility; its id and name are Hosting's.
- **Unchanged.** Testing supplies facts only, Change owns the judges, the controls library supplies the mechanism, the whole stays advisory, no WIRE, no flag entry, no delivery root, and the DO still follows the DO of C270.
- **Case.** T2157 pins that the modules run no process and name no Git command, and read through Hosting. It is RED until the DO.

## Not in this Change

The judges and the controls records; any station, workflow, job, flag entry, ruleset or WIRE; enforcement; a change to Testing or to the controls libraries; the DO of C270.
