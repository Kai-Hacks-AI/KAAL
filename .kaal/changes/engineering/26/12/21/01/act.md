# ACT - Engineering CHG43: one provenance verifier for Confirm and the relation, with pinned, expiring trust acquired through TUF

This retrospective covers [CHG43](../../../../../../../engineering/.kaal/02-changes/CHG43/plan.md). All of it is CPO approved and merged on the collector `kaal/engineering/confirm-verifier`:
- PLAN [#4829](https://github.com/Kai-Hacks-AI/KAAL/pull/4829) and its amendment [#4843](https://github.com/Kai-Hacks-AI/KAAL/pull/4843);
- SYNC [#5288](https://github.com/Kai-Hacks-AI/KAAL/pull/5288);
- PLAN amendment 1 [#5290](https://github.com/Kai-Hacks-AI/KAAL/pull/5290), with decisions D1 to D4;
- the license policy [#5292](https://github.com/Kai-Hacks-AI/KAAL/pull/5292), the Owner's decision to allow BlueOak-1.0.0;
- DO [#5291](https://github.com/Kai-Hacks-AI/KAAL/pull/5291).

## Test results

All runs were on Linux with Node 24.24.0, against the collector after #5291 (`eba02762`).

- **The Change Cases.** All six Case files are GREEN, 90 of 90 tests:
  - TC628: 3;
  - TC776: 14;
  - TC780: 40;
  - TC777: 15;
  - TC778: 7;
  - TC779: 11.

  Before the DO, 2 of 68 amendment tests passed against the collector, and those two are TC779's contradiction-stays-FAIL and both-attestations-PASS tests.
- **The durable Case** `scripts/provenance/trust.case.test.ts` is GREEN. It checks the committed trust material against main. Main has no trust folder yet, so the material counts as a first acquisition.
- **Regression detection is shown, not assumed.** I applied 29 mutations, M1 to M29, one at a time, and each turned at least one Case RED. The table is in #5291. They cover:
  - **the verifier:** the issuer, the key window, the expiry, the digests, the 90 days, the authoritative expiry, a future retrieval, and FAIL kept apart from UNKNOWN;
  - **the consumers:** the verifier removed from Confirm or from the relation, a single attestation kind accepted, an install not done from the lockfile, a second Sigstore importer;
  - **the acquisition check:**
    - target hash and length, the root chain, freshness at acquisition, declared expiries, evidence pins, the bootstrap;
    - delegation paths;
    - rollback against the previous timestamp and snapshot;
    - the metadata hash where supplied;
    - omission, substitution and an unreadable approved folder.
- **Other Cases.** Of the 39 other Case files that read `kaal-publishing.yml` or `packages-tool.sh`, two have planned changes that keep their intent:
  - Engineering CHG30 GAP2 now stubs the ship module;
  - CHG62 GAP10's PASS relation now carries both attestations.

  The 4 that are RED without this Change are unchanged: CHG46 GAP2, CHG51 GAP1, PACKAGES CHG30 GAP1 and PACKAGES T16.
- **Engineering's 13-source Cases:** the only RED is TC725, `workflow-drift: kaal-publishing.yml`. That is the drift between the source and the installed workflow, which only a WIRE removes. The CPO accepted it as the temporary disposition (see Lacked).
- **A real acquisition.** The trust material came from a real Sigstore TUF acquisition on 2026-12-20, from root v16. It expires on 2027-03-14, the npm role's signed expiry. A trial refresh against the live repository passed when checked against the approved folder and failed with `--approved none`. The trial was then discarded.

## Liked

- One verifier serves two consumers: PACKAGES Confirm, and HOSTS' `observeProvenance` in the relation step. Neither consumer holds verification logic, and a static Case keeps any second Sigstore importer out.
- **The reference client judges TUF.** `tuf-js`'s own trusted-metadata store and delegation walk handle the TUF security rules. Engineering keeps only its own policy: the binding of pinned files to signed targets, the expiry derivation and the evidence pins. The synthetic TUF repository signs every variant validly, so each test shows the check judging the one property it changes.
- **FAIL and UNKNOWN stay apart throughout.** A contradiction is FAIL. Missing, expired or uninstalled evidence is UNKNOWN, and never a PASS.

## Learned

- **Review the security claim, not the implementation.** The CPO asked us to prefer existing, standards-conformant machinery. Our own TUF replay had been correct for the properties it checked, but it left out metadata hashes, delegation boundaries and rollback. Replacing it with the reference client added those, and the tests proved them.
- **Rollback protection needs an anchor outside the new material.** History that a refresh declares about itself proves nothing. The anchor is the folder approved before, compared byte for byte, and only an explicit `null` means nothing was approved.
- **Name where a Case runs before claiming that it runs.** The DO description said that CI runs the durable Case, and no CI row does. I corrected this in review, and #5293 tracks the CI integration.
- **A license is a policy decision.** The Owner accepted BlueOak-1.0.0 itself, in the allowlist. Exempting package names would also have accepted whatever license those packages carry later.

## Lacked

- **The installed workflow is the old one.** `.github/workflows/kaal-publishing.yml` and `.github/scripts/` lack the verifier, so TC725 reports drift. Removing it needs a WIRE with the Owner's own go. The WIRE is not opened, and this Change does not authorize it.
- **CI does not run the durable trust Case.** Until #5293 is done, a refresh of the trust material is checked by review: the reviewer runs the durable Case or `trust-check.mjs --approved`.
- **Before rc.2 release authorization**, two prerequisites remain outside this Change:
  - the mandatory expected repository and workflow identity, a separate Change with the authorization and PACKAGES owners;
  - PACKAGES re-vendoring HOSTS with CHG28 `source`, without which the relation stays UNKNOWN.
- **The trust material expires on 2027-03-14.** A refresh is due when 30 days remain, and it goes through its own Change and WIRE (D2, D4).

## Longed For

The promotion of CHG43, reviewed separately, with:
- an explicit disposition of the TC725 drift on main between the promotion and the WIRE;
- a coordinated WIRE plan, for the Owner's separate authorization. The plan copies `kaal-publishing.yml`, `packages-tool.sh`, `confirm-with-verifier.mjs` and `scripts/provenance/` (without the acquisition tool's install) to `.github/`.

After that, in the agreed order, come PACKAGES' re-vendored HOSTS, the identity Change, and the PACKAGES publication gate with a controlled demonstration.

## Closed

The Change step is closed on its collector `kaal/engineering/confirm-verifier`. Nothing is claimed about `main` before the promotion. It makes no WIRE, live run, tag, pin, candidate, evaluation, staging or publication. The policy change in #5292 is the only change to dependency governance, and the Owner approved it. The HOSTS rc.2 publication HOLD and GUIDES CHG30 BLK1 are unchanged.
