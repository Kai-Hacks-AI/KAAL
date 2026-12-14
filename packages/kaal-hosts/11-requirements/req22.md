---
id: REQ22
guid: fbe9afe3-9506-43d2-b89c-9768558a4ca8
serves: [hosts/I2]
---

# REQ22 - HOSTS observes the provenance of a published version, bound to the artifact, and says whether it is authentic

This extends REQ15 and REQ19. HOSTS stays generic: the caller passes a registry, a package name, a version and the digest of the artifact it holds. HOSTS returns what the registry states and compares the publisher with nothing; what publisher is acceptable is the caller's.

- **`observeProvenance({ name, version, integrity, registry?, verifier? })`** reads the attestation document the version states (`dist.attestations.url`, on the registry's own origin; another origin is not fetched) and reports, per attestation and exactly as its statement states it: `predicateType`, `subjects` (name and digests), `bound` (a subject's sha512 equals the caller's artifact digest; `null` when no subject states a sha512), `publisher` (`repository`, `path`, `ref`, `builder` from an SLSA provenance statement; `null` when the statement states none), `source` (`uri`, `commit`, `invocation`: the source address and commit the SLSA statement names in its build definition and the run that built it, exactly as stated, never compared, `null` when the statement states none; a value that is not a string is reported as `null`), `authentic` and `unverified`. The result `detail` carries `provenance: { url, attestations }`.
- **The artifact digest is a SHA-512 SRI string of 64 bytes**; anything else is refused as an invalid invocation (`USAGE`) before the registry is read.
- **Missing evidence never hides an established failure.** An attestation HOSTS cannot read is reported (`authentic: null`, `unverified: true`, diagnostic `attestation-unreadable`) and the others are still judged. A rejection stays FAIL, in any order; with no rejection the result is UNKNOWN.
- **No attestations** stated by the version is PASS with `provenance: null`, never "unprovenanced". A document that cannot be read or classified is UNKNOWN.
- **Authenticity is the caller's verifier applied to the bundle HOSTS read.** HOSTS ships no verifier, no cryptography and no runtime dependency. `verifier(bundle)` is called with the very bundle object HOSTS parsed and returns `{ verified, statement }`. `authentic` is `true` only when the verifier accepts the bundle and the statement it returns equals the statement the bundle carries; the reported facts come from that returned statement. `false` when it rejects the bundle or returns another statement (the result is FAIL). `null` when no verifier is given or it cannot run (the result is UNKNOWN, never PASS). An attestation that is not `authentic: true` is `unverified: true`. A separately retrieved document does not count.
- HOSTS reads and verifies only: it publishes, stages and changes nothing.

Proven by TC96 on Linux, Windows and macOS against the loopback registry and the recorded attestations of `sigstore@2.3.1`, with a real verifier built from the Sigstore libraries (development dependencies only) and a pinned trusted root and npm key set recorded as fixtures, so the Case runs offline (REQ12 target selection). TC96 runs from source only: it needs the development dependencies, so it is not among the Cases the package ships (`verify self`), and nothing of the verifier ships.
