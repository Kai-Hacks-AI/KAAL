# PLAN - CHG9, PACKAGES owns package version identity

## Intent

The Owner decided on 2026-12-05 that PACKAGES owns package version identity ([C7 amendment #3932](https://github.com/Kai-Hacks-AI/KAAL/pull/3932) recorded the ownership only). A package delivers capabilities, agents, skills and exchanges, and they all inherit the package's identity. The settled product contract is **SemVer plus a content digest**. The SemVer comes from the package version, then from the relevant Git SemVer tag, then is `0.0.0`. A released version agrees with its release tag, and the exact content that was evaluated stays retrievable. BOOTS ([C5, block B1 #3944](https://github.com/Kai-Hacks-AI/KAAL/pull/3944)) preserves the identity at installation and registration, and GUIDES records the digest of the exact evaluated Skill beside it. Both need PACKAGES to supply it once. This PLAN makes PACKAGES do so: Pick reports it, Pack carries it, installation keeps it readable, and a Case proves each step.

Three identities stay apart. The **package content identity** (SemVer plus content digest) is this Change. The **tarball integrity** identifies the packed bytes and stays what it is today. The **evaluated Skill identity** belongs to GUIDES, which records its own digest next to the package identity and never replaces it.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/G1-identity-not-reported.md) | The receipt lists `version` and `contentIntegrity` but names no identity, applies no fallback when a package has no version, and nothing carries an identity through Pack and installation. | Pick reports one `identity` (SemVer and content digest) in its receipt, resolving the SemVer from the package version, then the relevant Git SemVer tag, then `0.0.0`. Pack carries it unchanged and an installed package's identity is readable through a documented PACKAGES interface, so BOOTS reads it and derives none. |

New requirement [REQ11](../../11-requirements/req11.md) carries this, and [TC20](../../11-requirements/TC20-package-identity.test.mjs) verifies it through the installed command only. The change Case [TC21](gaps/G1-identity-not-reported.case.test.mjs) tests the delta of GAP1 directly. Both are executable and RED until the DO.

## Verification

TC20 verifies REQ11 in three observations. The receipt carries the SemVer and a digest, two Picks of identical content report the same identity, and changed content reports a different digest under the same SemVer. A package without a version, outside any Git SemVer tag, has the version `0.0.0` and is not refused. The identity survives Pack and installation and is read back from the installed package through `kaal-packages identity <package-dir>`. TC21 verifies GAP1: Pack carries the identity of the Pick it packed unchanged. Neither Case fixes how the digest is calculated or where the identity is stored, only that it is present, repeatable, sensitive to content and readable. The Case guid for BOOTS is TC20, `db04a36c-c43d-4195-a411-e3be309861c2`.

## Scope

PLAN only, with no DO until it lands. This Change does not version a Skill or any other element on its own, adds no RELEASES dependency and changes no installation behavior of BOOTS. It adds one read interface, `kaal-packages identity <package-dir>`, which gives BOOTS a stable way to read the identity without knowing where it is stored. Reading a Git tag happens only when the package carries no version. Release enforcement, the check that a released version agrees with its tag, is stated in REQ11 and belongs to the CTO's mechanism.

## Decisions for the CTO

The product contract above is settled. These are mechanisms, and the PLAN builds on none of them:

1. **Metadata location.** Where the shipped identity lives and how it is read, given that the digest cannot sit in a file the digest covers. Options include a separate file in the tarball outside the digest, a manifest field set at Pack, or derivation from installed content by `identity`.
2. **Digest algorithm and coverage.** Today `contentIntegrity` is a SHA-512 over the selected files' own digests. Does the identity digest use it as it is, and does it cover exactly the shipped files?
3. **Development versus released.** How the two are told apart, for example SemVer build metadata, a prerelease form, or the digest alone with the release tag as the marker.
4. **Release enforcement.** Which side checks that a released version agrees with its tag, and where the tag convention comes from.
5. **Retention.** Who keeps the exact evaluated content retrievable by its identity once the Pick folder is gone.
