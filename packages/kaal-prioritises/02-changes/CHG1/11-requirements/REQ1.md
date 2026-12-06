---
id: REQ1
guid: d7901959-b5d5-4368-9818-e963429de30b
---

`kaal-prioritises order <candidates-dir> --method <name>` orders candidate files by the method the consumer selects. The method is explicit: PRIORITISES has no default, and criteria and method choice are consumer policy. The first supported method is `value-cost`: candidates are Markdown files with front matter `id`, `value` and `cost` (numbers greater than 0), ranked by `value / cost`, highest first, ties by `id` ascending. It is one valid method, not the definition of prioritisation, and no other method is needed now. The same candidates give the same order whatever the file names or read order. It exits 0 (PASS) and its result carries the ranked ids in `detail.order`. It needs no other KAAL capability and no repository.

**Verified by:** the built `kaal-prioritises order` with `--method value-cost` on a fixture of three candidates (`TC590`).
