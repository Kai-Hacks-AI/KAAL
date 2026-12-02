# C3 do

- The script reports `stray tests <defect>` for a record that carries a `tests` field, derives every state and Case line from the Case headers alone, and still exits as a complete discovery. The draft is removed.
- T1992, T1993 and T1994 turned GREEN together, since one script change answers all three, and `planned-red.json` is now empty.
- The fixtures of T1211, T1212, T1213 and T1215 write their Case files as `T<n>.test.mjs`, the name the package runner reads, in place of the retired `.red.mjs`.
- The Skill reference `inventory.md` says in one sentence that a record carries no list of Test Cases.
- `node --test packages/kaal-defect/test/cases.test.mjs`: 12 pass, 0 fail.
- Evidence is by hand: the Cases of kaal-defect run in no lane (engineering/D7), so the 12 passes above were run locally.
