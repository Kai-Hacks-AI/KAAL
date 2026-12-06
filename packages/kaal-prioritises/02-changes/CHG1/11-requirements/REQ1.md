---
id: REQ1
guid: d7901959-b5d5-4368-9818-e963429de30b
---

`kaal-prioritises order <candidates-dir>` reads candidate files (Markdown with front matter `id`, `value` and `cost`, numbers greater than 0) and ranks them by `value / cost`, highest first, ties by `id` ascending. The same candidates give the same order whatever the file names or read order. It exits 0 (PASS) and its result carries the ranked ids in `detail.order`. It needs no other KAAL capability and no repository.

**Verified by:** the built `kaal-prioritises order` on a fixture of three candidates (`TC590`).
