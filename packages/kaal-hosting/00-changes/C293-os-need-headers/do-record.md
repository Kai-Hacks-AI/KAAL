# C293 DO record

Change: hosting/C293. Implement: one first line `// os-need: platforms=<list>; classification=<text>; confidence=<estimated|observed>` in each of the 50 Hosting test files under `packages/kaal-hosting/04-test`, written by one scripted pass from `engineering/placement/os-need.json` (all 50 entries: platforms `linux,macos,windows`, confidence `estimated`, classifications unchanged). The diff is 50 files, 50 insertions, no deletion, and no line other than the header changes.

Read-back (run in the same pass, after writing): for each of the 50 entries, the file has exactly one `// os-need:` line, it is the first line, it matches the grammar of #3619 (platforms from linux, macos, windows without duplicates; classification without a semicolon; confidence estimated or observed), and its three values equal the entry's. Result: read back 50 of 50. A second check on the files themselves found 50 files on disk, and no file without a valid first-line header.

Nothing under `engineering/` is touched; the record stays until Engineering's DO removes it. The installed test suites that were run after the pass (app-reads, app-reviews) are unchanged: green.

Refactor: none.
