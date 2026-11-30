# C242 change

## Reason

C239 gave Controls one ratchet for Cases that are red on purpose, and left to each consumer why a red is listed, who may add to the list and where it is kept. The consumers keep their lists as files, and Engineering composes them: it reads the files and hands the Case ids to the judge. Kai decided (30 Nov, relayed by Engineering) that the lists share one format, that the kind of a list is its file and never a field, and that Controls owns the format's name. This Change states that format in one reference document. It adds no code: Controls imports nothing and reads no list, and a consumer writes the schema name as a plain string.

## PLAN

1. Record the intent I63, the Requirement F258 and the Cases T1959 and T1960 (plain `.test.mjs`), enduring and RED now.
   - T1959 holds `references/red-list.md`: it states `kaal-controls/red-list@1`, the fields `schema`, `entries`, `id` and `reference`, that the kind of a list is the file and never a field and that there is no schema name per kind; it names no kind, PLAN, record, control or path; it holds one JSON example that has exactly `schema` and `entries`, at least two entries with exactly `id` and `reference`, both non-empty strings, and unique ids.
   - T1960 holds the hand-over: the document says that Controls imports nothing, reads no list, that the composition hands plain ids to the judge and that the judge never reads the reference; the ids of the example are a `baseline` that `judgeRedRatchet` accepts (PASS when every listed id is observed RED) and a listed id that turns green blocks; `red-cases.md` leads to `red-list.md`.
   - Both run GREEN against a scratch copy of the package that holds the DO text. Each of these mutations is caught: the schema name changed, a kind field in the example, a second schema name for a kind, a duplicate id in the example, an entry field renamed, the sentence that Controls imports nothing removed, the sentence about the reference removed, a kind word or a repository path in the document, and the pointer in `red-cases.md` removed.
2. `00-changes/C242-.../planned-red.json` (schema `kaal-change/planned-red@1`, `{ id, reference }`, `reference: controls/C242`) lists T1959 and T1960. `test/plan-register.json` mirrors them until C220's DO removes the lane. No script, workflow, flag or ruleset change in the PLAN.

## DO

Authorized by this PLAN once approved, in the collector `kaal/controls/ratchet-red`, Markdown only: `references/red-list.md` is new (the format, the one example, what a consumer writes and what the composition does) and `references/red-cases.md` gains one sentence that leads to it, without any word that T1949 forbids. The entries of the two Cases leave `planned-red.json` and the mirror as each turns GREEN. Evidence in `change.md`: the diff touches Markdown under `skills/` only and the package lane is GREEN.

## Not here

- Reading the files, checking their shape, and the place of each list: the composition's (Engineering C65, #3436).
- Why a red is listed, who may add to a list and when: each consumer's control, and Change's rule that only a PLAN adds a red.
- Moving CTL20 or CTL36 to this format (a Release WIRE needs Kai's own go), and any flag, ruleset, promotion or publish.
- A comprehension or adoption check across the consumers: unknown until they use the format.

## Order

Independent of the 2 Dec delivery gates. The DO lands in the collector that holds C239.

## DO evidence

The DO adds `references/red-list.md` and one pointer paragraph in `references/red-cases.md`. T1959 and T1960 are GREEN and their entries have left `planned-red.json` and the mirror. The diff touches Markdown under `skills/` and the two Change files only, and changes no script, control or declaration.
