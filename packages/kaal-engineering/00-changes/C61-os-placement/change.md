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
