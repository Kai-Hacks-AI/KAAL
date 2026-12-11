# ACT - HOSTS CHG26: HOSTS observes the provenance of a published package

This retrospective covers [CHG26](../../../../../../../packages/kaal-hosts/02-changes/CHG26/plan.md): PLAN [#4709](https://github.com/Kai-Hacks-AI/KAAL/pull/4709), Test Case amendment [#4717](https://github.com/Kai-Hacks-AI/KAAL/pull/4717) and DO [#4730](https://github.com/Kai-Hacks-AI/KAAL/pull/4730). `observeProvenance({ name, version, integrity, registry?, verifier? })` reads the attestations a published version states and reports, per attestation, its subjects, whether one names the caller's artifact digest (`bound`), the publisher it states and `authentic`. HOSTS ships no verifier and no runtime dependency: the caller injects `verifier(bundle)`, and HOSTS applies it to the very bundle it read. TC94 and TC95 turned GREEN; TC96 proves REQ22 with a real Sigstore verifier, offline.

## Liked

- The binding is HOSTS' and the verification is the caller's, so a pass says something about the bytes HOSTS read and not about a separately retrieved copy (CPO review of the PLAN).
- The shapes were settled from the real attestations of `sigstore@2.3.1`, recorded as a fixture; TC96 verifies them with a real verifier against a pinned trusted root and npm key set, so it runs offline and the altered-payload bundle is rejected for real.
- The Sigstore libraries stay development dependencies only; `dist` and the packed tarball carry none of them.

## Learned

- Two Test Cases written in the PLAN contradicted each other for a call with no verifier (TC94 expected PASS, TC95 UNKNOWN). Running both against the first implementation showed it; the narrow amendment #4717 settled it before the DO. Run every Change Test Case together against a stub before the PLAN lands.
- The first library choice, `@sigstore/verify` 2.1.1, carries a DSSE payloadType advisory; the current line (4.1.5) is clean under `npm audit`. A development dependency is still a dependency to check.
- The DO's first version returned UNKNOWN at the first unreadable attestation, which could hide a rejection established on another one, and accepted `sha512-abc` as a digest. The CPO caught both; the fix reports an unreadable attestation, judges the rest, and requires a 64-byte digest. Missing evidence must not hide an established failure, in any order.

## Lacked

- The Sigstore trusted root is pinned from the library's seed of 2026-12-10, and the session could not reach the TUF mirror. Refreshing a pinned root, and the verifier a real Confirm uses, are the consumer's (PACKAGES Confirm and Engineering).
- Only one public package with provenance is recorded. A package published by the staging route (rc.1) has not been observed, because nothing is published yet.
- TC96 runs from source only (it needs the development dependencies); three-OS proof for it depends on the source test lane Engineering wires.

## Longed For

- Confirm comparing the stated publisher with the authorized release, outside HOSTS.
- The first real observation of an rc.1 attestation, once the Owner publishes.

## Closed

The Change is closed on main by its DO. This ACT grants no release authorization: no version, tag, staging, WIRE or publication is given here.
