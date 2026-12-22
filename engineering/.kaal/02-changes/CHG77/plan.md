---
id: CHG77
guid: ea11f06f-8a6d-4808-a25d-4d45f2990305
---

# PLAN - Engineering supplies the evidence Ship's release-tag gate reads

## Why

PACKAGES CHG39 is on main (promotion #5319, `8dda017b`): Ship now refuses a delivery unless it is given the repository, the repository of record and Engineering's observation of the live tag ruleset (`--repository`, `--remote`, `--tag-protection`). Its PLAN says who produces the observation: *"It is the Engineering follow-on Change's to produce; this Change only reads it."* The CPO handover of 22 December asks for that follow-on and then its WIRE. Until it exists, `stage publishing` calls Ship without those options, so Ship answers UNKNOWN and staging stays fail-closed.

This PLAN proposes only. It authorizes no DO, WIRE, live dispatch, staging, tag or publication. The HOSTS rc.2 HOLD and GUIDES CHG30 BLK1 are unchanged. No ruleset is written; the tag ruleset is only read, as it is today.

## From

- `stage publishing` runs `packages-tool.sh ship` with `--registry`, `--dist-tag`, `--authorization`, `--policy`, `--protection` and `--receipt`. It passes no `--repository`, `--remote` or `--tag-protection`.
- The stage job's checkout has no `fetch-depth`, so it holds one commit. Ship's ancestry condition (M is an ancestor of `HEAD`) cannot be read there.
- The tag ruleset is read twice in prepare publishing, with two different matching rules:
  - the `tag-protection` block (`curl`, every active tag ruleset, matches the release tag by pattern, exclusions and rules) only fails the step; it writes nothing;
  - a second block (`gh api`, a ruleset whose `include` equals the release tag pattern) copies the file and then writes `protection.json` as `{verified: true}`.

## To

1. **The observation (GAP2).** The one read of the rulesets (the `tag-protection` block, the stricter) writes `$RUNNER_TEMP/tag-protection.json`, one JSON object with the contract CHG39 settled: `{outcome, repository, rulesetId, target, enforcement, covers, rules, bypassActors}`. `repository` is the same string the tag block passes to PACKAGES as `--remote` (`https://github.com/<github.repository of publishing.json>.git`), from one variable, never spelled twice. `covers` is the tag's ref, `rulesetId` the id of the ruleset that matched. A ruleset that cannot be read, or lacks bypass actors, rules or ref patterns, is UNKNOWN; a ruleset that contradicts (not active, not a tag ruleset, a bypass actor, a rule missing, an exclusion that hits the tag) is FAIL. The block still fails the step on either, as today. The file travels in the `kaal-publishing-handoff` artifact.
2. **One read (GAP3).** The second ruleset read (`gh api` loop) and its copy are retired. `protection.json` is derived from the observation (`verified` is true only when the observation's outcome is PASS); it states nothing the observation does not.
3. **The Ship call (GAP1).** `stage publishing` passes `--repository "$PACKAGE"` (the package folder, a git work tree inside the checkout, which is the layout CHG39's Cases deliver), `--remote` with the same `record` string, and `--tag-protection` with the downloaded observation. The stage job's checkout gets `fetch-depth: 0`, so the ancestry and the content at M can be read there. Everything else in the call is unchanged.

Nothing is decided about authorizations, tags, dispatch or publication. PACKAGES' Ship and its gate are not touched, and no PACKAGES logic is duplicated: the workflow produces the observation and passes arguments; Ship judges.

## Because

The gate is only as good as the evidence it is given, and the evidence is Engineering's. A single read removes two rules for one fact; naming the repository in the observation binds it to the repository Ship verified the tag in; the full history is what lets Ship read M's ancestry at all.

## Test Cases

[TC783](gaps/GAP1-stage-publishing-gives-ship-the-three-inputs.case.test.ts) verifies [GAP1](gaps/GAP1-stage-publishing-gives-ship-the-three-inputs.md); [TC784](gaps/GAP2-one-read-writes-the-observation.case.test.ts) verifies [GAP2](gaps/GAP2-one-read-writes-the-observation.md); [TC785](gaps/GAP3-the-ruleset-is-read-once.case.test.ts) verifies [GAP3](gaps/GAP3-the-ruleset-is-read-once.md). All three are RED on main.

## Order

The collector `kaal/engineering/ship-gate-evidence` is cut from main. PLAN, then DO (the source `engineering/13-source/github/workflows/kaal-publishing.yml` only, nothing wired), then ACT, then promotion by Promoting. The WIRE (`kaal-publishing.yml`, a copy of main) is a separate PR on the Owner's own go after the DO. A live demonstration of Ship's gate is the separate controlled-provenance Change and needs its own authorization.
