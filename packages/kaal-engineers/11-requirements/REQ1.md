---
id: REQ1
guid: 06eae667-b41a-4178-b6cd-20b782d6b21b
---

The package ships the Engineering workflow standard as text for people and agents: row verbs `identify`, `prepare`, `verify` and `planned` (`planned X changes` and `planned X releases` report what is coming, never block, and state planned RED and UNKNOWN per Change or release, with the semantics of CHG26's `standard.md`); fixed names for every row that may be required; every row states its decision or result in words and as JSON from one value; positive evidence only; `prepare` is the fail-fast gate every verify row waits for. It is one authoritative standard: the package ships the text of Engineering's `standard.md` as written and never restates or varies it. The standard is shipped as a reference of the Skill and printed by `kaal-engineers standard`.

**Verified by:** `kaal-engineers standard` prints a text that names all five rules and the `planned` verb, and the same text is in the built Skill references. (`REQ1-standard-shipped.test.ts`).
