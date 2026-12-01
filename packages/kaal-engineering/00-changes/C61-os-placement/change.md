# C61 change

This is a PLAN and an assessment. It changes no CI, ruleset or schedule, and nothing here lands before the 2 December delivery. It is Engineering's part only; it aligns with Testing's C86 (#3347) and does not duplicate it.

## Authority

- **Testing** owns the Case and its per-Case `platforms` declaration (C86: data on the Case, undeclared means all, `casesFor(cases, platform)`, `execution.platform` in the report). Testing owns verdicts.
- **Hosting** owns the ability to execute an OS-specific test, for every capability, on a named platform.
- **Engineering** (this Change) owns placement: where a file runs, and the assessment of what that costs and saves.
- **Release** owns run frequency, which routes may skip a lane, and every WIRE.

## Design

A placement record `engineering/placement/os-need.json`, schema `kaal-engineering/os-need@1`, one entry for each Hosting test file (`packages/kaal-hosting/04-test/**/*.test.*`):

`{ file, platforms, classification, confidence }`

- `platforms`: the actual required set, a non-empty subset of `linux`, `macos`, `windows`. Linux is not a default and `linux | host` does not exist: a file that needs only Windows says `["windows"]`, one that is platform-independent says all three or the single platform the assessment accepts, and which of the two it is stays visible in `classification`.
- `classification`: the rationale (`host-boundary`, `in-memory`, `text-scan`, `fresh-install`).
- `confidence`: the evidence confidence, kept apart from the rationale: `estimated` (read from file shape) or `observed` (a run on that platform).

This is an interim, advisory record in Testing's vocabulary. When C86 lands, the record is generated from the Cases' own `platforms` and retired into them, so there is one platform authority. Acceptance and Guard are separate records after Hosting.

## Offloading assessment (explored, not decided)

The model to explore: a change runs the **change-relevant** standing tests, on the platforms they declare, through Hosting where a platform is needed; a **daily complete inspection** runs every Case on all three platforms and detects drift and missing platform dependencies. This may reduce per-change cost without weakening assurance, because the full matrix is still run every day.

The conditions the assessment must keep, as recorded constraints:

1. A daily green result never authorises a later promotion. Promotion evidence stays relevant to the change being promoted.
2. The daily inspection detects drift; it does not replace the change's own evidence on a platform that change touches.
3. What a change touches decides which platforms it needs, from the Cases' declared `platforms` and the Case-to-change traceability, not from a file list.

The assessment's own observations come with the second DO (a run per platform on a throwaway branch). The trial's numbers stay estimates until then.

## One new Case

T1923 (F255), RED in this PLAN (`.red.mjs`): the record is absent.

## Not here

No `ci.yml`, matrix, ruleset, schedule or WIRE change: a daily run and any move of a file to another job are Release's WIRE and need their own go, after the 2 December delivery. No `platforms` field on Cases (Testing, C86). No Hosting execution feature (Hosting). No run-frequency decision (Release).

## Amendment 1 (RIGID): the file declares its own platform need

Why. T1923 compares the record with the Hosting test files exactly, so Hosting cannot add a test file without an Engineering change, and no order of two pull requests is green: the record entry without the file fails (a file the record names is absent), and the file without the entry fails. A Hosting DO also cannot write under `engineering/`. hosting/C285 (#3616) hit it, and hosting/C262 (#3538) will. This is the brittleness RIGID removes. Nothing is weakened: the platform vocabulary, the one-set-per-file rule and the no-linux-default rule stay rigid.

Design. Each Hosting test file carries its own declaration in one header line (F255 clause 1). Engineering's `discoverOsNeed(root)` reads the files and returns `{ entries, undeclared, invalid }`, and `judgeOsNeed` returns PASS, FAIL (invalid or repeated) or UNKNOWN (undeclared). The record `os-need.json` is dropped. This matches the note above that the record is interim and is retired into the Cases' own `platforms` when Testing's C86 lands: the declaration then moves from the header line to the Case, and only `discover.mjs` changes.

New Cases, RED in this PLAN (`.red.mjs`, RED because `discover.mjs` is absent and the record still exists): T2100 a declared file is accepted anywhere with no record, T2101 an undeclared file is UNKNOWN naming it, T2102 invalid declarations fail (empty, unknown platform, a linux or host split, a duplicate platform, a bad confidence, no classification), T2103 two declarations in one file fail, T2104 the record is absent and every real Hosting test file declares. All five are GREEN in a scratch tree with `discover.mjs`, the headers migrated from the record and the record removed.

The DO adds `discover.mjs`, activates T2100 to T2104, retires T1923, deletes `os-need.json`, and migrates the declarations of the existing Hosting test files into their header lines by one scripted pass that adds the first line and changes nothing else. That edits files Hosting owns, so the DO asks Hosting's go first and lands on a collector Hosting is not changing at the same moment. After it lands, Hosting's DOs add their own header line, so #3616 and #3538 need no Engineering entry.

Option not taken: hand-over. Hosting would tell Engineering each new test file, Engineering would add the entry, and the record and the Hosting DO would land together on one collector. It keeps the current F255 and T1923 and costs no migration, but every Hosting test file stays an Engineering Change, the two owners must coordinate every PR, and a hand-over missed by either side turns main red. I recommend the declaration in the file.

Not here: no `ci.yml`, matrix, ruleset, WIRE or schedule change, and no `platforms` field on Cases (Testing, C86).
