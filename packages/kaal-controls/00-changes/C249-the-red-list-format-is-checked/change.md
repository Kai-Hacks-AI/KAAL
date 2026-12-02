# C249 change

## What is built (in the DO)

`skills/kaal-controls/scripts/lib/red-list.mjs`, in the Controls library, pure, no imports: `readRedList(input)` answers `{ verdict, ids, findings }`, and exports `RED_LIST_SCHEMA = 'kaal-controls/red-list@1'`. `input` is a parsed document or its JSON text. The caller reads the file; the function opens none and imports nothing.

A well formed list is the one F258 states: `{ schema: 'kaal-controls/red-list@1', entries: [ { id, reference } ] }`, `entries` a list (possibly empty), every `id` and `reference` a string with a visible character (not empty, not whitespace-only), every `id` unique. The kind is the file, never a field.

- Well formed: `PASS`, `ids` the entry ids, `findings` empty. An empty list is a verified empty list.
- Another `schema` (`kaal-change/planned-red@1` included, named in the finding), a missing or non-list `entries`, an entry that is not an object, an `id` or `reference` that is not a non-empty string, a repeated `id`, or `null`, absent or unparseable input: `UNKNOWN` with the cause, `ids` empty. Never an empty list, never a pass. What "no file for this kind" means is the caller's.
- Pure and deterministic: it neither changes its argument nor depends on key order, and it runs on a frozen argument.

The Skill guidance is a short section in `references/red-list.md` that names the function and the three answers. F258's wording is narrowed as above; its Cases T1959 and T1960 keep passing.

## Cases (RED in this PLAN)

- T1989 (F260 clauses 1 and 2): a well formed list, parsed or as JSON text, passes with its ids, and an empty list passes with none.
- T1990 (F260 clause 3): every malformed shape, and text that does not parse, is UNKNOWN with no ids, `kaal-change/planned-red@1` among them and named.
- T1991 (F260 clauses 4 and 6): the function is pure, exports the schema name, and `red-list.md` names it and its library path.

## Not here

No list is created or changed, no command, lane, workflow, ruleset, WIRE or flag, and no conversion of Change's lists. Merging the four lists into one baseline is Engineering's (F266). Who may grow a list is each owner's PLAN.

## The DO

`scripts/lib/red-list.mjs` is built and `references/red-list.md` has the section "Checking a list". T1989, T1990 and T1991 are GREEN, so their entries leave `planned-red.json`, which is now empty. The package suite passes. F258's Cases T1959 and T1960 still pass.

CPO review of the DO (2 Dec): an `id` or `reference` of whitespace only is UNKNOWN too. F260 clauses 1 and 3 and Case T1990 say so, and the function checks it. Nothing else changed.
