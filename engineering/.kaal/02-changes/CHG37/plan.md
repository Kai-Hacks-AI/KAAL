---
id: CHG37
guid: 62719236-fd74-42f5-881b-02b6c6ce9577
---

# PLAN - the confirm path of the publishing workflow runs, and is shown to run

## Why

Confirm of HOSTS 0.0.1-rc.1 (run 48549115582, after Kai approved the staged version on npmjs) ended ERROR: "PACKAGES Confirm answered exit 1 with no readable result: node:internal/modules/package_json_reader". The `confirm-publishing` job installs nothing: the `npm ci --prefix packages/kaal-packages` steps exist for stage mode only. Nothing was compared with the registry.

**Why the earlier work missed it.** CHG30 Cases cut the confirm step between its markers and replaced the PACKAGES tool with a stub (`PACKAGES_TOOL_SH`); they never ran the job's steps in order, with the real tool, so the missing installation and the real tool were out of reach. CHG36 corrected the guard step the first dispatch had broken and said in its ACT that the other steps were not executed end to end; the confirm job had no Case that did. The executable-verification direction (Owner/CPO) names exactly this: structural and cut-region Cases are not evidence of function.

## From

The confirm job cannot load the PACKAGES tool. No Case runs the confirm job as the runner would.

## To

1. **The confirm job installs the PACKAGES tool's dependencies** before the confirm step (`npm ci --ignore-scripts --prefix packages/kaal-packages`, as the stage job does).
2. **The Cases run the real confirm job, not a cut region.** `confirm-run.ts` (a fixture, not a Case) takes the `run:` blocks of the `confirm-publishing` job from the workflow file in order and runs them in a temporary repository: the job's own installation, the real shell, jq, `packages-tool.sh` and the real PACKAGES tool. Only the environment is faked: HOSTS' own fake registry (`packages/kaal-hosts/11-requirements/fixtures-npmjs/fake-registry.ts`, owned by HOSTS, used here as is) on localhost, and a `gh` stub that answers the staging-run question. The receipt and authorization have the shape of the real ones (the fields of the actual rc.1 authorization).
3. **Scenarios (TC614):** a consistent publication, where the provenance cannot be observed, is UNKNOWN naming the provenance and never ERROR; other bytes on the registry are FAIL naming the integrity; an unreachable registry is UNKNOWN and never ERROR.
4. **The dist-tags are read as the registry states them (TC615).** `npm view <name>@<version> dist-tags --json` returns the map; the workflow reads `.["dist-tags"].latest` from it and never sees `latest`. It reads `.latest`. The `latest` policy applies from 0.0.1 (Owner decision on this PR): `latest` on a prerelease below 0.0.1, which includes `0.0.1-rc.N`, is not a finding. From 0.0.1 on, `latest` on a prerelease of a later version (for example `0.0.2-rc.0`) without a declared first publication is a FAIL, as the step intends. The authorized `next` dist-tag is still verified. RELEASES owns the policy; the floor is read from `publishing.json` once RELEASES states it there, and until then the DO keeps it as the single named value 0.0.1.
5. **Not in this Change:** the provenance read (BLK1) and so a PASS. Until HOSTS and PACKAGES supply it, Confirm of a correct publication is honestly UNKNOWN. Changes `engineering/.kaal/wiring/workflows/kaal-publishing.yml` and the Cases; one WIRE (Owner's own go) replaces `.github/workflows/kaal-publishing.yml`; the Confirm redispatch needs the Owner's go again. No ruleset or required-check change.

## Amendment 1: the CHG30 fake npm answers the tag map in a shape npm does not give

The CHG30 Case TC603 (`CHG30/gaps/GAP2-confirm-knows-a-first-publication.case.test.ts`) answers `npm view <name>@<version> dist-tags --json` with the tags under a `dist-tags` key, which is the shape the workflow wrongly reads. With the `latest` read corrected (item 4), four of its tests go RED for that reason alone. The DO corrects that fake to answer the tag map as npm does (the tags at the top level) and keeps its `identities` field as the stand-in for BLK1. Not one expectation, outcome or message of that Case changes, and no Case is weakened or removed: only the environment it fakes becomes the real one. This is a Case change in the DO, so it is stated here first.

## Amendment 2: the CHG30 Cases that put `latest` on `0.0.1-rc.0` follow the Owner's policy

The Owner's policy (item 4: `latest` on a prerelease below 0.0.1 is no finding) makes three tests of the same CHG30 Case TC603 read a state that is no longer a finding: the ones that expect FAIL because `latest` points at `0.0.1-rc.0` with no first publication declared (lines 65 to 67 and 114 to 120 of the Case). The DO moves `latest` in those fixtures to `0.0.2-rc.0`, a prerelease from the floor on; every assertion stays as it is, and the tests that expect PASS or a stable `latest` do not change. A first publication, which sets `latest` on the release itself, is untouched. No Case is weakened or removed.

## Findings for the Owner (no decision taken here)

- Decided by the Owner on this PR: `latest` pointing at a prerelease below 0.0.1 is irrelevant (rc.1 is not failed for `latest` pointing at `0.0.1-rc.0`); the policy is enforced from 0.0.1, and the authorized `next` is still verified. RELEASES owns the policy.
- Pending the Owner: the CPO recommends keeping the descriptive authorization and PACKAGES establishing the correspondence to the registry's publisher identity.
- Confirm cannot reach PASS before BLK1.

## Needs

| Block | Need | Owner |
| --- | --- | --- |
| [BLK1](blocks/BLK1-provenance-is-observable.md) | A read of the registry's provenance (repository, workflow, commit) of a published version. | HOSTS, PACKAGES |

| [BLK2](blocks/BLK2-the-publisher-identity-is-comparable.md) | A comparison of the declared trusted publisher (descriptive) with the registry's publisher identity ({id, oidcConfigId}), by correspondence rather than equality. | PACKAGES (decision pending the Owner) |

Until BLK1 is met the provenance stays UNKNOWN; until BLK2 is met rc.1 Confirm reports FAIL on `trustedPublisher`. BLK1 gates a PASS scenario only; GAP1 and GAP2 do not depend on it and the PLAN states no PASS Case.

## Because

A confirm that cannot run cannot confirm, and a check that reads a field the registry does not give sees nothing.

## Cases

[TC614](gaps/GAP1-the-confirm-path-runs.case.test.ts) verifies [GAP1](gaps/GAP1-the-confirm-path-runs.md). RED today: the job installs nothing, PACKAGES Confirm cannot load, and every scenario ends ERROR.

[TC615](gaps/GAP2-latest-is-read-as-the-registry-states-it.case.test.ts) verifies [GAP2](gaps/GAP2-latest-is-read-as-the-registry-states-it.md). It judges three states: `latest` on `0.0.1-rc.0` (below the floor) and on the stable line are not findings; `latest` on `0.0.2-rc.0` is a FAIL. RED today for the same reason, and still RED after the installation alone: `latest` stays unread.

## Out of scope

The provenance read, the other steps of the workflow, the WIRE, any redispatch, any ruleset or required check.

## Second finding for the Owner (found by running the real path)

PACKAGES compares the trusted publisher the authorization declares with what npmjs states ({id, oidcConfigId}) by equality. The rc.1 authorization declares a descriptive object (provider, repository, workflow, ...), so a Confirm of rc.1 will FAIL on `trustedPublisher` even once the install and the `latest` read are fixed. The Cases here use a declaration in the stated shape. Which side changes is for PACKAGES and the Owner (see BLK2); this Change does not touch the authorization.
