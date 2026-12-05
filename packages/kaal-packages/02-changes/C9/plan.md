# PLAN - PACKAGES owns package version identity

## Intent

The Owner decided on 2026-12-05 that PACKAGES owns package version identity ([C7 amendment #3932](https://github.com/Kai-Hacks-AI/KAAL/pull/3932) recorded the ownership only). A package delivers capabilities, agents, skills and exchanges, and they all inherit the package's identity. The identity is the SemVer together with a content digest, so that development states which share a SemVer are told apart. BOOTS ([C5, block B1 #3944](https://github.com/Kai-Hacks-AI/KAAL/pull/3944)) preserves the identity at installation and registration, and GUIDES records the digest of the exact evaluated Skill. Both need PACKAGES to supply it once. This PLAN makes PACKAGES do so with the smallest step: Pick reports the identity, Pack carries it, and a Case proves it.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [G1](gaps/G1-identity-not-reported.md) | The receipt lists `version` and `contentIntegrity` but names no identity, so every consumer would derive its own. | Pick reports one `identity` in its receipt (the SemVer and a content digest of what is selected to ship). Equal content gives an equal identity, changed content a different digest under the same SemVer, and Pack carries the Pick's identity unchanged. |

New requirement [REQ11](../../11-requirements/req11.md) carries this, and [TC20](../../11-requirements/TC20-package-identity.test.mjs) verifies it through the installed command only. The change Case [TC21](gaps/G1-identity-not-reported.case.test.mjs) tests the delta of G1 directly. Both are executable and RED until the DO.

## Verification

TC20 verifies REQ11: the receipt carries the SemVer and a digest, two Picks of identical content report the same identity, changed content reports a different digest under the same SemVer, and a Pick without a usable package version yields no successful receipt. TC21 verifies G1: Pack carries the identity of the Pick it packed unchanged. Neither Case fixes how the digest is calculated, only that it is present, repeatable and sensitive to content. The Case guid for BOOTS is TC20, `db04a36c-c43d-4195-a411-e3be309861c2`.

## Scope

PLAN only, with no DO until it lands. This Change does not version a Skill or any other element on its own, adds no RELEASES dependency, reads no Git tag and changes no installation. It stops at the receipt and Pack. The shape of what ships to the installer is a CTO decision (below), so it is not built here.

## Questions for Kai and the CTO

These stay open decisions. The PLAN builds nothing that depends on them.

1. **Where does the shipped identity live?** The digest cannot sit in a file that the digest covers. Options: a separate `identity.json` in the tarball and outside the digest, a field in the package manifest set at Pack, or only in the receipt. BOOTS needs something installed to read.
2. **How do development and released states differ?** For example SemVer build metadata (`1.2.3+<digest>`), a prerelease form, or the digest alone with the release tag as the marker.
3. **What exactly does the digest cover, and which algorithm?** Today `contentIntegrity` is a SHA-512 over the selected files' own digests. Does the identity digest use that, or the tarball bytes, or both under different names?
4. **What when the manifest has no version?** The Owner's order is package version, then Git tag, then `0.0.0`. Today Pick refuses a missing version. Should it fall back, and who reads Git, PACKAGES or the consumer?
5. **How do released versions agree with release tags?** Which side checks it, and where does the tag convention come from?
6. **Retention.** Who keeps the record of an identity once the Pick folder is gone?
