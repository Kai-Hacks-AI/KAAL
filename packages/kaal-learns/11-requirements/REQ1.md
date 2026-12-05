---
id: REQ1
guid: c761d601-59ed-4e98-84db-cc3f534e8aec
---

A learning is one of four kinds, each in its own folder under `20-learnings`: `retros` (RT), `research` (RS), `rehearsals` (RH), `reviews` (RV). The folder itself belongs to the package layout (PACKAGES); the kinds and their ids belong to LEARNS. Each record carries `id` and `guid` in its frontmatter, and the id carries the prefix of its kind. An unknown kind folder, a record without id or guid, and an id with the prefix of another kind are each reported as a fact with the file (`unknown-kind`, `missing-guid`, `foreign-prefix`).

**Met when:** a conforming fixture reports no fact against it, and fixtures with an unknown kind, a record without guid and a retro with a review id each report their fact with the file.
