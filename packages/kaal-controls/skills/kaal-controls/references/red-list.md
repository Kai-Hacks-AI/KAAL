# The red list

A list of Cases that are red on purpose is a JSON file with this shape. Every list has it, whatever it is held for.

```json
{
  "schema": "kaal-controls/red-list@1",
  "entries": [
    { "id": "test/cases.test.mjs > Cases > a/T1.test.mjs", "reference": "a pointer to what the red is held for" },
    { "id": "test/cases.test.mjs > Cases > b/T2.test.mjs", "reference": "another pointer" }
  ]
}
```

- `schema` is the string `kaal-controls/red-list@1`. It is plain content: the owner of a list writes it as text and imports nothing.
- `entries` is a list of `{ id, reference }`. Both fields are non-empty strings and every `id` is unique.
- `id` is the Case id exactly as the run reports it.
- `reference` is a pointer that the owner of the list keeps. The judge never reads the reference.

## The kind is the file

The kind of a list is the file's name and place, never a field, and there is no schema name per kind. A list has no field for a reason, an owner or a date. Who may add to a list, when, and where it is kept are the owner's.

## Who does what

Controls imports nothing and reads no list file. Whoever composes the run reads the files, checks the shape, and hands the Case ids as plain ids to `judgeRedRatchet` (see [red-cases.md](red-cases.md)), as `baseline` and `previous`. The judge answers by those ids only.

## Checking a list

`readRedList(input)` in `scripts/lib/red-list.mjs` is the check of the shape, for a composition that wants one. `input` is the parsed document or its JSON text; the function opens no file and imports nothing, and the caller reads the file. It answers `{ verdict, ids, findings }`:

- `PASS` with the ids in order. A well formed list with no entries is a verified empty list: `PASS` with no ids.
- `UNKNOWN` with the cause and no ids, for another schema (a list of a different name is never read as this one), a missing or malformed `entries`, an entry without an `id` or a `reference`, a repeated `id`, or text that is not JSON. UNKNOWN is never an empty list: a caller must not hand an UNKNOWN answer to the judge as an empty baseline.

The answer also holds `entries`: the validated `{ id, reference }` of each entry, in order, new objects, with the reference exactly as the list gave it. The reader never reads, trims or interprets a reference, and an UNKNOWN answer has no entries as it has no ids. A consumer that needs a reference reads the reference from this answer and neither reads the document again nor validates it again.
