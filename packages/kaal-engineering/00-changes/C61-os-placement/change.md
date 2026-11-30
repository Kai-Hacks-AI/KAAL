# C61 change

Split of the trial's follow-up (Engineering: OS placement and a Linux-only run; Testing: the per-Case `platforms` declaration; Release: run frequency and which routes may skip the OS lanes). This Change is Engineering's part only.

## Design

A placement record `engineering/placement/os-need.json`, schema `kaal-engineering/os-need@1`: one entry for each Hosting test file (`packages/kaal-hosting/04-test/**/*.test.*`), `{ file, needs, basis }`. `needs` is `linux` (runs anywhere) or `host` (needs a real Windows or macOS), `basis` is the reason (`host-boundary`, `in-memory`, `text-scan`, `fresh-install`). The first DO classifies from file shape, marks the record `basis: estimated`, and is advisory only. It changes no workflow.

The Linux-only evidence run (the same files on Linux alone, to see if the `linux` ones pass) is a second DO on a throwaway branch, after the record exists; its result replaces `estimated` by `observed` per file. Testing's `platforms` declaration then takes over the per-Case need and the record is retired into it. Acceptance and Guard are separate records after Hosting.

## One new Case

T1923 (F255), RED in this PLAN (`.red.mjs`): the record is absent.

## Not here

No `ci.yml`, matrix, ruleset or WIRE change: moving a file to a Linux-only job is a WIRE, which Release owns and needs its own go. No `platforms` field (Testing). No run-frequency change (Release).
