# C331 change

## Reason

Defect's adoption feedback on `readRedList` (observed by Defect, relayed 2 and 3 Dec; the Owner's decision on the hand-over of 2 Dec, "no temporary duplicate reading or validation"): the Known RED list needs each entry's reference as well as its id. Today `{ verdict, ids, findings }` gives ids only, so a consumer would read and validate the document a second time. The improvement belongs to the library, because the reader already holds the validated entries.

## PLAN

1. Amend F260 (clause 7 and the list of its Cases): the answer is `{ verdict, ids, entries, findings }`; `entries` are new `{ id, reference }` objects in order, the reference exactly as given; `ids` is unchanged; every UNKNOWN has no entries; an empty list passes with none. Nothing else in F260 changes, and T1989, T1990 and T1991 stay as they are.
2. Cases T2285 (entries in order, as given, none for an empty list), T2286 (every kind of malformed input is UNKNOWN with no ids and no entries), T2287 (the entries are new objects, frozen input is accepted, an answer is not shared with the next, and `red-list.md` names entries and says the consumer reads its references from the answer). Each is RED now by assertion, GREEN against a scratch DO with the whole package suite (184 passed), and five mutants are each caught by a Case: a trimmed reference, an entry that is the input object, entries on UNKNOWN, entries on an empty list, and changed ids.
3. `planned-red.json` lists T2285 to T2287. No wiring, no script change beyond the DO.

## The DO

`scripts/lib/red-list.mjs` builds `entries` beside `ids`, and `references/red-list.md` gains one paragraph. Entries leave `planned-red.json` as each Case turns GREEN.

## Not here

Reading a file, interpreting a reference, who may add to a list, Defect C2's own DO and Engineering's composition. Defect C2 DO starts when this DO is on main.

## Done (DO)

`readRedList` now returns `entries` (validated `{ id, reference }`, in order) beside `ids`; UNKNOWN returns none. T2285 to T2287 are GREEN and `planned-red.json` is empty. Package suite 149 of 149. Defect C2 DO can start once C331 is on `main`.
