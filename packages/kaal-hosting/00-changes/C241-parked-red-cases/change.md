# C241 change

## From

Fifteen `.red.mjs` files are parked: no suite runs them, so nothing observes them and the red ratchet cannot list them. Fourteen of them pass when run, and the fifteenth fails on a missing path. The census counts them as red; they are not.

## To

1. **The eight drafts in Change folders are kept as historical evidence, explicitly distinguished from Cases.** Each `*.red.mjs` of a Change that has its ACT is renamed `*.red-draft.txt` in its own folder (a git rename: the bytes do not change, so the evidence of the red state is not rewritten). A `.txt` is not run, not imported and not matched by any Case glob, and its name says what it is. References to the old names (text in the Change's own records and in the headers of the Cases delivered from them) are updated by name only; no assertion is touched. The same rule holds from now on: a draft stays `.red.mjs` while its Change is in flight and is renamed in the ACT that closes the Change. The layout migration (hosting/C217) lists these files by name in its `moves.json`; its DO reconciles that list with the new names.
2. **The seven defect Cases become Cases that run, green.** `06-defects/*.red.mjs` are renamed `*.test.mjs` and delivered as package-check Cases (`04-test/package-check/`, which runs against the installed package), each keeping the Test Case ids its header names (for example hosting/T101 to T103, T108 and T109, T137, T227 to T229, T243 and T244). Each is added to the `test:publisher` suite. Assertions are byte-identical. Only two things change in each file: the header (it no longer says RED or run-by-hand) and, in D7's, the path (it reads the built package's shipped Markdown, not a source folder that has none). The defect records (`D5` to `D13`) are changed only where they name a file or a Case version (blob id): the links and that bookkeeping follow the renames. Their state is not set by anyone: the Defect contract derives it from the Test Cases that point at the Defect, so once these Cases run, the state of D5 to D13 is derived from their observed results (all green and discovery complete is `answered`). No `status` field is edited and nothing is declared answered by hand. No Case is added.
3. **Hosting has nothing on the red ratchet.** The accepted-red list for Hosting is empty and stays empty. A defect found later gets a red Case that runs from the start, with a planned or known kind, as the Controls PLANs define.
4. **A parked red file cannot return unseen, and no folder is exempt.** A new Case (the RED Case of this PLAN) scans the whole package: a `.red.mjs` is allowed only in a Change folder that has no `act.md` (a Change in flight); anywhere else, including in a finished Change, it is a finding. There is no exemption for a folder as such, so a real Case parked in a Change folder is found too.

## Because

A parked file proves nothing: fourteen are green and one is broken, and none of that was seen because nothing runs them. Running the defect Cases makes the fixes regress-checked on every build instead of by hand, and lets the Defect mechanic derive their state. The drafts are history: they stay, byte for byte, under a name that says so.

## FAR (because of Features we have to Accept Regression)

1. Regression: every Case of Hosting stays GREEN. The seven renamed Cases are run on Linux, macOS and Windows by the existing lanes; any that is red on a host in the DO is not hidden: it is listed and brought back by a PLAN amendment, never skipped.
2. Accept list: none.
3. Feature Case, RED today (`parked-red.red-draft.txt`, hosting/T1953): no `.red.mjs` file lies in Hosting except in a Change folder that has no `act.md`, each of the historical drafts is a `.red-draft.txt`, and each of the seven defect Case files named above is a `.test.mjs` file in `04-test/package-check` that a suite runs. It fails today on the fifteen files.

## Not in this Change

A control, a ratchet list, a WIRE, a flag, a promotion, a publication or any change to a Case's assertion. The state of any defect record: it is derived by the Defect mechanic from the Cases, never edited here. Changes on collectors that are not on `main` (hosting/C219, C237) are not touched here; when they are promoted they rename their finished drafts, and the new Case finds them if they do not.

## Questions

1. Hosting's layout migration (hosting/C217) lists "where the `06-defects` Case drafts go" as open. This PLAN answers: package-check, as delivered Cases. C217 follows it and reconciles its `moves.json` with the renamed drafts.

## DO

Not authorized by this PLAN until it is approved. Then: the seven renames and header and path edits, the links and Case versions in D5 to D13, the manifest hashes, the delivered RED Case, and one run of the whole suite on the three hosts.

## ACT

The retrospective, in the ACT template's chapters, after the DO.
