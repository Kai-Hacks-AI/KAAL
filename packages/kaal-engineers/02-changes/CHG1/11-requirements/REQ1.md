---
id: REQ1
guid: 06eae667-b41a-4178-b6cd-20b782d6b21b
---

The package ships the Engineering workflow standard as text for people and agents: row verbs `identify`, `prepare` and `verify`; fixed names for every row that may be required; every row states its decision or result in words and as JSON from one value; positive evidence only; `prepare` is the fail-fast gate every verify row waits for. The standard is shipped as a reference of the Skill and printed by `kaal-engineers standard`.

**Verified by:** `kaal-engineers standard` prints a text that names all five rules, and the same text is in the built Skill references. (`test-cases/REQ1-standard-shipped.test.ts`).
