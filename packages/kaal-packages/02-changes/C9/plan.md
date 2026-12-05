# PLAN - CHG9, PACKAGES owns package version identity

## Intent

The Owner decided on 2026-12-05 that PACKAGES owns package version identity ([C7 amendment #3932](https://github.com/Kai-Hacks-AI/KAAL/pull/3932) recorded the ownership only). A package delivers capabilities, agents, skills and exchanges, and they all inherit the package's identity. The settled product contract is **SemVer plus a content digest**. The SemVer comes from the package version, then from the relevant Git SemVer tag, then is `0.0.0`. A released version agrees with its release tag, and the exact content that was evaluated stays retrievable. The last two are recorded as deferred requirements ([REQ12](../../11-requirements/req12.md), [REQ13](../../11-requirements/req13.md)) with no Case yet, so they read UNKNOWN. BOOTS ([C5, block B1 #3944](https://github.com/Kai-Hacks-AI/KAAL/pull/3944)) preserves the identity at installation and registration, and GUIDES records the digest of the exact evaluated Skill beside it. Both need PACKAGES to supply it once. This PLAN makes PACKAGES do so: Pick reports it, Pack carries it, installation keeps it readable, and a Case proves each step.

Three identities stay apart. The **package content identity** (SemVer plus content digest) is this Change. The **tarball integrity** identifies the packed bytes and stays what it is today. The **evaluated Skill identity** belongs to GUIDES, which records its own digest next to the package identity and never replaces it.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/G1-identity-not-reported.md) | The receipt lists `version` and `contentIntegrity` but names no identity, applies no fallback when a package has no version, and nothing carries an identity through Pack and installation. | Pick reports one `identity` (SemVer and content digest), resolving the SemVer from the package version, then the relevant Git SemVer tag, then `0.0.0`. Pack carries it unchanged and an installed package states it in a documented, tool-free form that BOOTS reads without running PACKAGES and without deriving it. |

New requirement [REQ11](../../11-requirements/req11.md) carries this, and [TC20](../../11-requirements/TC20-package-identity.test.mjs) verifies it through the installed command only. The change Case [TC21](gaps/G1-identity-not-reported.case.test.mjs) tests the delta of GAP1 directly. Both are executable and RED until the DO.

## Verification

TC20 verifies REQ11 in four observations. The receipt carries the SemVer and a digest, two Picks of identical content report the same identity, and changed content reports a different digest under the same SemVer. A package without a version, outside any Git SemVer tag, has the version `0.0.0` and is not refused. A package without a version takes the version of its Git SemVer tag. The identity survives Pack and installation and is read from the installed package as a plain file, `identity.json` at the package root, without running PACKAGES. TC21 verifies GAP1: Pack carries the identity of the Pick it packed unchanged. Neither Case fixes how the digest is calculated, only that it is present, repeatable and sensitive to content. The location `identity.json` is proposed so that a documented place exists for BOOTS to read, and changing it is a one-line amendment in REQ11's Case. REQ12 and REQ13 have no Case: they are deferred and read UNKNOWN until the CTO decides their mechanisms. The Case guid for BOOTS is TC20, `db04a36c-c43d-4195-a411-e3be309861c2`.

## Scope

PLAN only, with no DO until it lands. This Change does not version a Skill or any other element on its own, adds no RELEASES dependency and changes no installation behavior of BOOTS. It documents where an installed package states its identity, in the PACKAGES package standard, so BOOTS reads a plain file and needs no PACKAGES executable. A `kaal-packages identity <package-dir>` command that prints and checks it is a convenience only. Reading a Git tag happens only when the package carries no version. Release tag agreement and retention are separate deferred requirements (REQ12, REQ13), not part of this Change's Cases.

## Decisions for the CTO

The product contract above is settled. These are mechanisms, and the PLAN builds on none of them:

1. **Metadata location.** The PLAN proposes `identity.json` at the package root, outside the digest it states. The CTO may choose another documented form, such as a manifest field set at Pack.
2. **Digest algorithm and coverage.** Today `contentIntegrity` is a SHA-512 over the selected files' own digests. Does the identity digest use it as it is, and does it cover exactly the shipped files?
3. **Development versus released.** How the two are told apart, for example SemVer build metadata, a prerelease form, or the digest alone with the release tag as the marker.
4. **Release enforcement.** Which side checks that a released version agrees with its tag, and where the tag convention comes from.
5. **Retention.** Who keeps the exact evaluated content retrievable by its identity once the Pick folder is gone.

## Amendment: requirement Cases that list the dist contents

[REQ11](../../11-requirements/req11.md) puts `identity.json` into every picked package. Two requirement Cases assert the exact contents of a Pick, so their expectation follows the requirement: [T1](../../11-requirements/test-cases/T1-repeatable-pick.test.mjs) (REQ1, repeatable Pick) and [T8](../../11-requirements/test-cases/T8-declared-typescript-build.test.mjs) (REQ7, declared build). Both list `identity.json` among the selected files. Nothing else in them changes. They are RED until the DO.

## Amendment: SemVer validity and tag selection

CPO review of the DO (#3967): the SemVer the identity carries must be a valid SemVer, and the Git tag chosen when the package has no version must be chosen deterministically. [TC20](../../11-requirements/TC20-package-identity.test.mjs) gains three observations through the public interface: an explicit version that is not a valid SemVer (`1.2`, `latest`, `01.2.3`, `v1.2.3`, `1.2.3.4`, `1.2.3-`, empty) is refused with `needs-fix` and no handoff; a tag of this package (`<name>@<semver>`) takes precedence over generic tags (`v<semver>`, `<semver>`) and tags of other packages never count; among valid tags the highest SemVer by precedence is selected, with prerelease ordering and numeric comparison (`1.10.0` over `1.9.0`, `2.0.0-rc.1` over `2.0.0-beta.2`), and invalid tags are ignored. They are RED until the DO. Release tag agreement and retention stay deferred (REQ12, REQ13).

## Amendment: Pack verifies the shipped identity file

CPO review of the DO (#3967): Pack must verify that the `identity.json` it ships equals the identity in the receipt, not only that its bytes match the inventory. [TC20](../../11-requirements/TC20-package-identity.test.mjs) gains one negative observation: a `dist/identity.json` that contradicts the receipt identity, with the receipt's per-file integrity updated to match it, is refused by Pack with no successful receipt. It is RED until the DO.
