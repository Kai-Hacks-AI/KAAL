# C293 change

## From

The operating-system need of each Hosting test file is declared in a record Engineering owns, away from the file. A Hosting Change that adds a test file cannot go green without an Engineering Change landing in a particular order, and no order is green.

## To

The declaration moves into the file. (hosting/C293)

1. Each of the 50 existing Hosting test files under `packages/kaal-hosting/04-test` gets one first line `// os-need: platforms=<list>; classification=<text>; confidence=<estimated|observed>`, the three values copied unchanged from that file's entry in `engineering/placement/os-need.json` (platforms written `linux,macos,windows`). Nothing else in a file changes: no code, no import, no test name.
2. One scripted pass writes the lines from the record, and a check in the DO's record proves that the 50 lines, read back, equal the 50 entries (file by file, value by value) and that no file has two lines or none.
3. A Hosting test file added later carries its own header: hosting/C285's DO (#3616) and hosting/C262's later DOs add theirs in their own change.
4. Hosting adds no Case. The proof is Engineering's: the headers are inert to T1923 (the record still matches), and Engineering's DO activates its discovery Cases T2100 to T2104, which read these lines.

## Because

The files are Hosting's, the discovery and the judgement are Engineering's (CPO). A declaration beside its file cannot disagree with the file or lag behind it, and Hosting can add a test without an Engineering hand-over.

## FAR (because of Features we have to Accept Regression)

1. Regression: none. A comment line changes no Case.
2. Accept list: none.
3. Feature Cases: none in Hosting (red-first proof is Engineering's T2100 to T2104, red until these headers exist).

## Not in this Change

The discovery, the judgement and the removal of the record (Engineering's DO), any Case, any value change (a value stays as the record has it, `estimated`), the headers of the two files hosting/C285 adds, and a promotion.

## Questions

None.
