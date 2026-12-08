---
id: CHG28
guid: 7c1e5f0a-3b6d-4a52-9e1f-2d84b0c6a713
---

# PLAN - a KAAL package is staged on npmjs only by one workflow, from the exact artifact the Owner authorized, and the Owner approves it on npmjs

## Why

HOSTS 0.0.1-rc.0 was published by hand (Kai, 12-08) and npm trusted publishing (OIDC) is being set up for the next versions. A first-time manual publish is the only one that cannot be automated; from rc.1 the path must not depend on a person's token on a laptop. Publishing needs one named, protected place, so that the registry stages only what passed Pick, Pack and the Owner's authorization, and records where it came from (provenance).

## From

No publishing workflow. `kaal-packages` Ship delivers a verified artifact into a destination folder and Confirm verifies it there; `references/shipping-npmjs.md` names `npm publish` of the verified tarball and trusted publishing as the consumer's choice. Nothing in `.github` publishes.

## To

1. **One workflow, `kaal-publishing.yml`, named `KAAL publishing`, for all packages.** Publishing is Engineering's (the consumer's) step of the lane, not a capability of one package. The npm trusted publisher of each package names exactly this file.
2. **Trigger: `workflow_dispatch` only**, with the inputs `package` (a folder under `packages/`), `authorization` (the path of the authorization file, committed on main) and `mode` (`stage` or `confirm`). No pull request, push or tag trigger: nothing starts by accident.
3. **The workflow only stages; the Owner approves on npmjs.** The job runs `npm stage publish`, which npm always allows to a trusted publisher and which needs no second factor. The package is then held by npmjs until the Owner approves it there (2FA), which is the approval step of KAAL's delivery model (Ship pushes to staging, the Owner approves at the destination, Confirm verifies). Nothing is approved or published by the workflow. **No GitHub environment is used**: the approval that matters is the registry's, so a second one in GitHub would only duplicate it.
4. **The trusted publisher on npmjs is stage-only:** workflow filename `kaal-publishing.yml`, environment blank, and both "Allow npm publish" and "Allow npm dist-tag" left unchecked, so a direct `npm publish` or a dist-tag change from this workflow is refused by the registry itself. The package setting stays "Require two-factor authentication and disallow bypass 2fa tokens".
5. **Permissions** at the top are `contents: read`; only the job that stages adds `id-token: write`. No `NPM_TOKEN`, no secret: the registry accepts the run through OIDC.
6. **Mode `stage`, order inside the job:** (a) check out main at the dispatched commit; (b) Pick and Pack the package with the PACKAGES tool from this commit and its tool tarball (the same steps `prepare hosts` runs); (c) **Ship** verifies the Pack receipt against the authorization, which must bind package name, version, tarball integrity, destination (the registry from `engineering/.kaal/config/publishing.json`) and the dist-tag (`prereleaseDistTag` for a prerelease, never `latest` by default), and the protections evidence; any mismatch stops the run before the registry is touched; (d) `npm stage publish "$TARBALL" --provenance --tag "$DIST_TAG"` stages exactly the tarball that was verified, never a rebuilt one. The run ends there and says that the Owner's approval on npmjs is pending.
7. **Mode `confirm`**, dispatched after the Owner approved on npmjs: **Confirm** reads the registry (`npm view <name>@<version> dist.integrity dist-tags --json`) and compares version, dist-tag and integrity with the Pack receipt; the run is red unless they agree, and UNKNOWN (red) while the version is not yet published. A stage whose outcome is uncertain is not retried before the registry has been looked at. PACKAGES' planned Confirm that reads npmjs itself replaces the `npm view` step when it lands; this Change asks PACKAGES for nothing and writes nothing into its folders.
8. **Evidence:** the step summary and one JSON artifact state, from one value, the commit, package, version, integrity, dist-tag, authorization file, Ship result, stage result and, in mode `confirm`, the Confirm result. Anything not obtained is UNKNOWN and fails the run.
9. **Changes the workflow only.** The WIRE that installs `.github/workflows/kaal-publishing.yml` is the Owner's own go on the exact pull request and travels alone. The trusted-publisher entries are the Owner's settings. No ruleset or required check is changed. The first stage through it is a separate Owner go on the exact run.

10. **Target layering (Kai, 12-08: HOSTS abstracts the machinery: Windows, Linux, macOS, git, GitHub, npmjs).** (1) HOSTS provides the generic npmjs abstraction (stage a tarball, read a version's registry state), knowing no KAAL package. (2) PACKAGES Ship stages and Confirm reads the registry, both through HOSTS. (3) `kaal-publishing.yml` only wires: trigger, package, version, dist-tag and the trusted publisher. **Until HOSTS and PACKAGES deliver, the two inline npm steps of this Change (`npm stage publish` and `npm view`) are a stopgap**: each carries the marker comment `# STOPGAP: HOSTS npmjs abstraction, PACKAGES Ship/Confirm`, nothing else in the workflow talks to npm, and a later Change replaces them with the PACKAGES calls. This Change asks HOSTS and PACKAGES for nothing and writes nothing into their folders.

11. **Release mechanics, provisionally Engineering's (Kai, 12-08).** Engineering takes, for now, the SemVer version of a release, the Git tag `@kaihacksai/<name>@<version>` (the `releaseTagPattern` of `engineering/.kaal/config/publishing.json`) and the dist-tag rules: a prerelease version is staged only with `prereleaseDistTag` (`next`), and `latest` never points at an rc. They move later to their final owner (likely RELEASES) and this Change does not decide who. The workflow reads them from the consumer config and the authorization, and refuses a prerelease version with any other dist-tag before it stages. PACKAGES takes the version and dist-tag as inputs, and HOSTS only executes.

12. **Follows the workflow standard (STD1, `engineering/.kaal/wiring/workflows/standard.md`); nothing new is invented.** Checked against main: rows have fixed names (`prepare publishing`, `stage publishing`, `confirm publishing`, never a matrix); `prepare publishing` is the fail-fast gate (Pick, Pack, Ship verification) and `stage` and `confirm` wait for it; every row writes the job summary and a job output `result` `{row, outcome, counts, failed, os, artifact}` from one value; a pass is positive evidence, and UNKNOWN fails the row. Where the standard does not fit, the deviation is stated: there is **no `identify` row**, because the workflow starts only by `workflow_dispatch` on a named package and there is no changed-files decision to make (the standard's identify is for pull-request rows); and the inputs `mode` and `authorization` are Engineering's own, because nothing on main defines a publishing input yet. If the standard later grows a publishing rule, this Change follows it.

13. **Staging only from main and the authorized revision (CPO review on #4482).** The dispatch ref is not assumed. The first step of `prepare publishing` (the `# guard-begin` to `# guard-end` block) refuses, before Pick, Pack or any npm command, unless: `GITHUB_REF` is `refs/heads/main`; the checked-out `HEAD` equals `GITHUB_SHA`; the authorization file exists at that revision and names a `revision` equal to it; and the package folder is a plain folder under `packages/`. Each refusal is FAIL and says which condition failed. Nothing that can write to the registry has run by then.
14. **Confirm consumes the original staged receipt and authorization, never a rebuilt one.** Mode `stage` keeps, as one artifact `kaal-publishing-receipt`, the Pack receipt, the authorization file and the Ship result it staged, and its digest is printed in the step summary. Mode `confirm` takes the input `stage_run` (the run id of the staging run), downloads that artifact, and compares the registry (`npm view`) with that receipt: version, dist-tag and integrity. It runs no Pick and no Pack. It refuses, before the registry is read, when the artifact is missing, when the staging run was not this workflow on main, or when the receipt's integrity does not equal the authorization's.
15. **Refusal is proved before any registry action.** TC49 cuts the guard block of item 13 and the confirm check of item 14 out of the workflow source and runs them on synthetic input with a fake `npm` first on the `PATH` that records every call: a dispatch from another ref, a revision that differs from the authorization, a missing authorization, a package outside `packages/`, a confirm without the staged artifact and a confirm whose receipt and authorization disagree are each refused, and the fake `npm` was called zero times.

## Because

A publish is the one step nobody can take back. It must therefore run in one place, from a verified artifact, after an authorization that names that artifact, approved by a person on the registry itself, with a registry-checked result and no long-lived token.

## Cases

[TC49](gaps/GAP1-publishing-has-one-protected-workflow.case.test.ts) verifies [GAP1](gaps/GAP1-publishing-has-one-protected-workflow.md). RED today: the workflow source does not exist.

## Out of scope

Any change to PACKAGES, any ruleset or required check, the trusted-publisher entries, and the first publication through the workflow.
