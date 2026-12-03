# C339 change

## From

A consumer that must record bytes once writes its own check on top of `update`: read, compare, refuse or skip. Each does it differently, and none is covered by a Case.

## To

One function. (hosting/C339)

1. **hosting/F137** [hosting/I1]: **`recordOnce(dir, key, bytes)`** stores `bytes` under `key` in the existing directory `dir`, as one file in a directory named by the key, published by `update` (so under its lock, all or nothing). It returns `{ recorded: true }` when it stored the bytes, and `{ recorded: false }` when the key already holds exactly these bytes, changing nothing. Two calls at the same moment with the same key and bytes record once.
2. **hosting/F138** [hosting/I1]: **A key is never overwritten and a bad key is never guessed at.** The same key with different bytes is refused with the classified error `RECORD_DIFFERS` and the stored bytes stay as they were. A key that is not one portable name (empty, a path, a dot name, a reserved or over-long name, or one that differs from an existing key only by case) is refused with `RECORD_KEY_INVALID` before anything is written. A key whose directory exists without a record is refused (`RECORD_DIFFERS`) and never treated as free.
3. **hosting/A61** [hosting/F137, hosting/F138]: `recordOnce` and its two codes live in `scripts/index.ts` beside `update`, built only on `update` (no other write), exported from the package with its types. It stores nothing but the bytes: no timestamp, no key list, no index. There is no append store; JSON lines wait for a consumer's demonstrated need.
4. **Cases.**
   - hosting/T2327 [hosting/F137]: the first call records and returns `recorded: true`; a second call with the same bytes returns `recorded: false` and leaves the directory byte for byte unchanged; two simultaneous calls record once.
   - hosting/T2328 [hosting/F138]: different bytes under a recorded key are `RECORD_DIFFERS` and the original stays; an empty key, a path, `.`, `..`, a reserved name, an over-long name and a case-only duplicate are `RECORD_KEY_INVALID` with nothing written; a key directory without a record is refused.
   - hosting/T2329 [hosting/A61] (outer Case, `04-test/engineering-check/plan/`, reads the source): `recordOnce` writes only through `update`, is exported, and no append store or other write path was added.
5. **Order.** Independent of the other open Hosting Changes. The DO adds test files, so it waits for the OS-declaration transition to say what a new Hosting test file must carry (see the Questions).

## Because

A record that can be written twice or overwritten gives a consumer's ledger no footing. The check belongs once in Hosting, which already holds the lock and the all-or-nothing publication, not in each consumer.

## FAR (because of Features we have to Accept Regression)

1. Regression: none. A new function and two error codes; no existing Case changes.
2. Accept list: none.
3. Feature Cases, RED today: T2327 to T2329 fail on `main` (`recordOnce` does not exist). Drafts in this folder.

## Not in this Change

An append or JSON-lines store, a key index or listing, deleting or replacing a record, expiry, anything about what a record means, and any claim that the work behind a record ran once.

## Questions

1. Which OS declaration the DO's new test files need depends on Engineering's ratchet on F255/T1923 (handover 11). The DO takes whatever the transition then requires.
2. The CTO's realization (one file per key, same bytes no-op, different bytes classified refusal, portable keys) is followed as given; the file layout (a directory per key holding one `record` file) is the only choice made here, because `update` publishes directories.
