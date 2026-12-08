---
id: CHG28
guid: 7c1e5f0a-3b6d-4a52-9e1f-2d84b0c6a713
---

# PLAN - a KAAL package is published to npmjs only by one protected workflow, from the exact artifact the Owner authorized

## Why

HOSTS 0.0.1-rc.0 was published by hand (Kai, 12-08) and npm trusted publishing (OIDC) is being set up for the next versions. A first-time manual publish is the only one that cannot be automated; from rc.1 the path must not depend on a person's token on a laptop. Publishing needs one named, protected place, so that the registry accepts only what passed Pick, Pack and the Owner's authorization, and records where it came from (provenance).

## From

No publishing workflow. `kaal-packages` Ship delivers a verified artifact into a destination folder and Confirm verifies it there; `references/shipping-npmjs.md` names `npm publish` of the verified tarball and trusted publishing as the consumer's choice. Nothing in `.github` publishes.

## To

1. **One workflow, `kaal-publishing.yml`, named `KAAL publishing`, for all packages.** Publishing is Engineering's (the consumer's) step of the lane, not a capability of one package. The npm trusted publisher of each package names exactly this file and the environment `publishing`.
2. **Trigger: `workflow_dispatch` only**, with the inputs `package` (a folder under `packages/`) and `authorization` (the path of the authorization file, committed on main). No pull request, push or tag trigger: nothing publishes by accident.
3. **Environment `publishing`** (protected, required reviewer = the Owner, branches limited to main) is the second approval, on the exact run. The job `publish` declares it, so the run waits there before any step that can write to the registry. Creating the environment is the Owner's own setting.
4. **Permissions** at the top are `contents: read`; only the job `publish` adds `id-token: write`. No `NPM_TOKEN`, no secret: the registry accepts the run through OIDC.
5. **Order inside the job:** (a) check out main at the dispatched commit; (b) Pick and Pack the package with the PACKAGES tool from this commit and its tool tarball (the same steps `prepare hosts` runs); (c) **Ship** verifies the Pack receipt against the authorization, which must bind package name, version, tarball integrity, destination (the registry from `engineering/.kaal/config/publishing.json`) and the dist-tag (`prereleaseDistTag` for a prerelease, never `latest` by default), and the protections evidence; any mismatch stops the run before the registry is touched; (d) `npm publish <tarball> --provenance --tag <dist-tag>` publishes exactly the tarball that was verified, never a rebuilt one; (e) **Confirm** reads the registry and compares version, dist-tag and integrity with the receipt; the run is red unless they agree. A publish whose outcome is uncertain is not retried before Confirm has looked at the registry.
6. **Consuming PACKAGES.** Ship and Confirm as they are today verify against a destination folder. Step (d) is the consumer's own delivery (`shipping-npmjs.md`), and step (e) needs Confirm to read the registry. PACKAGES' planned Confirm that reads npmjs itself is not required to land first: until then the workflow runs `npm view <name>@<version> dist.integrity dist-tags --json` and compares it with the receipt, and says so in the step summary. This Change asks PACKAGES for nothing and writes nothing into its folders.
7. **Evidence:** the step summary and one JSON artifact state, from one value, the commit, package, version, integrity, dist-tag, authorization file, Ship result, publish result and Confirm result. Anything not obtained is UNKNOWN and fails the run.
8. **Changes the workflow only.** The WIRE that installs `.github/workflows/kaal-publishing.yml` is the Owner's own go on the exact pull request and travels alone. The environment and the npm trusted-publisher entries are the Owner's settings. No ruleset or required check is changed. The first publish through it is a separate Owner go on the exact run.

## Because

A publish is the one step nobody can take back. It must therefore run in one place, from a verified artifact, after an authorization that names that artifact, behind a person's approval, with a registry-checked result and no long-lived token.

## Cases

[TC49](gaps/GAP1-publishing-has-one-protected-workflow.case.test.ts) verifies [GAP1](gaps/GAP1-publishing-has-one-protected-workflow.md). RED today: the workflow source does not exist.

## Out of scope

Any change to PACKAGES, any ruleset or required check, the environment, the trusted-publisher entries, and the first publication through the workflow.
