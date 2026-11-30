# C241 change

## From

Fifteen `.red.mjs` files are parked: no suite runs them, so nothing observes them and the red ratchet cannot list them. Fourteen of them pass when run, and the fifteenth fails on a missing path. The census counts them as red; they are not.

## To

1. **The eight drafts in Change folders stay as they are, as Change records.** They are never run and so never observed; they are not Cases and are not handed to the ratchet. Nothing is renamed, moved or deleted: they are the evidence of the red state (the layout migration, hosting/C217, moves them with their Change). Controls confirmed that the red ratchet judges only the observed Cases it is handed and needs no folder rule.
2. **The seven defect Cases become Cases that run, green.** `06-defects/*.red.mjs` are renamed `*.test.mjs` and delivered as package-check Cases (`04-test/package-check/`, which runs against the installed package), each keeping the Test Case ids its header names (for example hosting/T101 to T103, T108 and T109, T137, T227 to T229, T243 and T244). Each is added to the `test:publisher` suite. Assertions are byte-identical. Only two things change in each file: the header (it no longer says RED or run-by-hand) and, in D7's, the path (it reads the built package's shipped Markdown, not a source folder that has none). The defect records (`D5` to `D13`) link to the new names and carry the new Case version (blob id) with the Run that shows each green. No Case is added.
3. **Hosting has nothing on the red ratchet.** The accepted-red list for Hosting is empty and stays empty. A defect found later gets a red Case that runs from the start, with a planned or known kind, as the Controls PLANs define.
4. **A Case in Hosting that is `.red.mjs` and outside a Change folder is a finding.** A new Case (the RED Case of this PLAN) checks it, so a parked red file cannot return unseen.

## Because

A parked file proves nothing: fourteen are green and one is broken, and none of that was seen because nothing runs them. Running the defect Cases makes the fixes regress-checked on every build instead of by hand. The drafts are history and stay as it.

## FAR (because of Features we have to Accept Regression)

1. Regression: every Case of Hosting stays GREEN. The seven renamed Cases are run on Linux, macOS and Windows by the existing lanes; any that is red on a host in the DO is not hidden: it is listed and brought back by a PLAN amendment, never skipped.
2. Accept list: none.
3. Feature Case, RED today (`parked-red.red.mjs`, hosting/T1953): no `.red.mjs` file lies in Hosting outside a Change folder, and each of the seven defect Case files named above is a `.test.mjs` file in `04-test/package-check` that a suite runs. It fails today on the seven files.

## Not in this Change

A control, a ratchet list, a WIRE, a flag, a promotion, a publication or any change to a Case's assertion. The Change records stay. The state of the defect records (D5, D6 and D8 say `confirmed` while their Cases pass): answering them is the Defect product's to decide, and the DO only records the green Run.

## Questions

1. The defect records say a defect is answered only by a Run "at this Case version, in the Change that corrects it". The fixes landed in other Changes. Does the Defect product accept the green Run of this Change for D5, D6 and D8, or does it want them left `confirmed`? The DO changes no state without its word.
2. Hosting's layout migration (hosting/C217) lists "where the `06-defects` Case drafts go" as open. This PLAN answers: package-check, as delivered Cases. C217 follows it.

## DO

Not authorized by this PLAN until it is approved. Then: the seven renames and header and path edits, the links and Case versions in D5 to D13, the manifest hashes, the delivered RED Case, and one run of the whole suite on the three hosts.

## ACT

The retrospective, in the ACT template's chapters, after the DO.
