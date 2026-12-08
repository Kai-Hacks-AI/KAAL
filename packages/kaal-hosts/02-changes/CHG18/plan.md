---
id: CHG18
guid: 709a1803-eaae-4828-9e8a-ec35d1174485
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 9bf34a76-7a53-49ff-9f0f-01af77c672aa
    kind: planned
    reason: GAP1 - HOSTS cannot view what the npm registry holds; RED until the CHG18 DO
  - guid: 0f6065fb-98c8-4de3-b3b1-5a8a545e5abd
    kind: planned
    reason: GAP2 - HOSTS cannot fetch a tarball and rehash it; RED until the CHG18 DO
  - guid: 40558680-39d4-4cd1-9e2b-49941447baf3
    kind: planned
    reason: GAP3 - HOSTS cannot stage the publish of a given file with an explicit dist-tag; RED until the CHG18 DO
---

# PLAN - HOSTS abstracts npmjs (rc.1)

## Why

Kai (2026-12-08): HOSTS abstracts machinery that has no meaning of its own: Windows, Linux, macOS, git, GitHub and npmjs. The npm registry is an abstraction like GitHub: generic, with no Publisher and no release knowledge. Callers pass names, versions, files and tags. HOSTS decides no version, no tag name and no dist-tag. Version and tag rules sit provisionally with Engineering and move later.

This reverses [CHG17](../CHG17/plan.md) in one respect. CHG17 removed the destination abstraction (`readDestination`, `retrieveDestination`, CHG6) because a distribution destination was PACKAGES' need. Kai's 2026-12-08 ruling is that npmjs is host machinery. What comes back is not CHG6's shape (a destination id with adapters, `absent|staged|published` states): it is the smaller, npm-specific shape below. CHG6's text stays in git history as prior art only.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-registry-view.md) | HOSTS cannot report what the registry holds for a package. | `viewPackage(name)` returns the versions, per version the integrity, the dist-tags and the publish times, exactly as the registry states them. |
| [GAP2](gaps/GAP2-no-tarball-fetch.md) | HOSTS cannot fetch a published tarball. | `fetchTarball(name, version, file)` writes the registry's tarball to a file the caller names and returns the sha512 integrity it computed itself, next to the integrity the registry states, and whether they agree. |
| [GAP3](gaps/GAP3-no-stage-publish.md) | HOSTS cannot stage a publish. | `stagePublish(file, {tag})` stages the given tarball under the dist-tag the caller names, and returns what npm answered. There is no direct publish. |

## What the DO does (shape, not solution detail)

- Adds REQ14 (guid `c3c90247-1c63-4111-a374-cda0801d0caf`, the target the three gaps name) stating the three functions and the rules below, with its requirement Case.
- Adds one source module and exports the three functions from the public library, with README parameter and return shapes and the shipped `.d.ts` (the F4 item of the rc.0 evaluation, for the new functions only).
- Results use HOSTS' own vocabulary: observed facts are PASS-able facts; an answer HOSTS cannot classify, an unreachable registry or a missing credential is UNKNOWN or an execution error, never a guessed value. Absence is reported only when the registry answered 404.
- `viewPackage` and `fetchTarball` read the registry over HTTPS (the registry URL is a parameter; the default is `https://registry.npmjs.org`, and a loopback registry is what the Cases use). They need no npm CLI and no credential for a public package.
- `fetchTarball` never trusts the registry's own digest: it hashes the bytes it received. A mismatch with the stated integrity, or with an `expectedIntegrity` the caller passes, is reported as a fact and the file is not left looking valid.
- `stagePublish` runs npm: `npm stage publish <file> --tag <tag>`. The caller must pass a tag; HOSTS has no default, so there is no implicit `latest`. It never runs `npm publish`. HOSTS passes no credential on a command line and never prints one.
- Nothing here names a KAAL package, a Publisher, a release, a version rule or a tag rule.

## Open points the DO settles with evidence, not by guess

- **Staging needs npm 11.15.0 or newer** (the npm docs for [staged publishing](https://docs.npmjs.com/staged-publishing)); the 10.x here has no `npm stage`. The DO reports an older npm as UNKNOWN ("cannot stage with this npm"), and the Case that needs a real `npm stage` is proven against a recorded npm ≥ 11.15 or a fake that behaves as its docs describe. The registry's own staging is not exercised by any Case, since that needs an Owner credential (below).
- **How npm is located and run without a shell**, including `npm.cmd` on Windows. This is the rc.1 backlog item "locating npm's JS entry" and the argv-list form of `runCommand`; the DO does both or states which part it leaves out.
- **Credentials and OTP.** Staging never prompts for 2FA (approval does), so `stagePublish` runs non-interactively and fails as UNKNOWN or an execution error if npm asks for input. Approval is not part of HOSTS.
- **Three-OS proof.** `viewPackage` and `fetchTarball` run against a loopback registry on Linux, Windows and macOS like the rest of HOSTS. `stagePublish` is proven with a fake `npm` on each OS (the launch, the argv, the tag) and with the real registry only when the Owner runs it.

## Not here

Direct publish, approval of a staged version, any version, tag or dist-tag decision, the Publisher App, any WIRE, ruleset, registry or publication action, and any change to the rc.0 package already on npmjs. The next version and its release PLAN follow separately after this DO.
