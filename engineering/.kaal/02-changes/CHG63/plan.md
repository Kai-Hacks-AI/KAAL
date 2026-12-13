---
id: CHG63
guid: c6f8df16-7a1f-4760-aaef-7f6d0242bb3b
---

# PLAN - controlled artifact handoff for the first publication (rc.0)

## Why

Kai (12-13): control the artifact separately from the final publication action. For rc.0 the package does not exist on npmjs, so trusted publishing cannot be configured yet and the first publication is done by hand. The workflow can still build and verify the exact artifact, enforce the evaluation, authorization and release tag preconditions (CHG62), produce the approved tarball with its integrity evidence, and release that tarball for manual publication only after every gate has passed. Kai then publishes that exact tarball by hand; Confirm verifies the published integrity equals the handed-off tarball. A deliberately non-compliant publisher with direct npmjs access can still bypass the authorized path (for example by publishing without the handoff at all, or never dispatching Confirm): that is a residual access-control risk, stated, not a reason to drop the controlled path. What Confirm detects is the substitution of the artifact, a different registry and a different dist-tag; it does not claim to detect every bypass. After rc.0, trusted publishing closes the manual gap as far as npmjs permissions allow. This PLAN proposes only; no publication is authorized.

## From

The workflow can only stage through Ship on npmjs. There is no way to obtain the verified tarball without a registry operation, and Confirm needs a Ship receipt that a hand-published version does not have.

## To

1. **Mode `handoff`.** Dispatch accepts `handoff` next to `stage` and `confirm`. It runs the same `prepare-publishing` job (guard, release tag, tag protection, preflight, Pick, Pack and Ship verification, all reused from PACKAGES through `packages-tool.sh`; nothing is re-implemented). A job `handoff-publishing`, which needs `prepare-publishing` and runs only in this mode, uploads the exact packed tarball and its record as the artifact `kaal-publishing-tarball`. It has no `id-token` permission, no `npm publish` and no `ship --registry`: it performs no registry operation, and a FAIL or UNKNOWN gate produces no tarball artifact.
2. **Record.** A marked block (`# handoff-record-begin` to `# handoff-record-end`) first requires the integrity computed from the tarball file to equal the integrity of the authorized artifact (the authorization's `integrity`, the artifact that was evaluated, demonstrated and authorized): a mismatch is a FAIL naming both values and no record and no artifact are released. It then writes `handoff.json`: name, version, the computed integrity, the authorized registry, `access: public` and dist-tag (from the authorization, never from the environment), source commit M, release tag, dispatch commit D and run id.
3. **Confirm is bound to the actual run.** Confirm takes the id of the handoff run (as it takes the staging run today). A marked block (`# handoff-run-begin` to `# handoff-run-end`) refuses unless that run is a successful handoff-mode run of this workflow on main, proven by the run holding the `kaal-publishing-tarball` artifact, so a successful stage or confirm run is rejected (FAIL), cannot read it (UNKNOWN), or the record's own run id differs from the supplied one (FAIL). The record is the artifact of that run, downloaded by run id; a hand-supplied `handoff.json` is never accepted. A block `# handoff-confirm-begin` to `# handoff-confirm-end` then compares the registry integrity of `<name>@<version>` with that record, and also the registry and the dist-tag the registry holds with the authorized ones: PASS when all equal, FAIL naming both values when one differs, UNKNOWN when one cannot be read. Provenance of a hand-published version is stated as not applicable (information, not PASS for provenance); Confirm of provenance applies from the first trusted-publishing release.
4. **Procedure for the one manual step (not enforced by the workflow):** download `kaal-publishing-tarball`, check its integrity against `handoff.json`, publish exactly that file with `npm publish <file> --registry <authorized registry> --access public --tag <authorized dist-tag>` (`next` for a prerelease), then dispatch Confirm with the handoff run id.

## Because

Controlling the artifact (what is published) and controlling the act (who publishes) are different controls. The workflow can fully control the first; for rc.0 it cannot control the second. Handing off the exact verified tarball makes the normal path controlled and a substituted artifact, registry or dist-tag detectable by Confirm (not every deviation: publishing outside the path stays possible), without needing trusted publishing before the package exists. UNKNOWN stays distinct from FAIL.

## Test Cases

[TC688](gaps/GAP1-a-handoff-releases-the-tarball-only-after-every-gate.case.test.ts) verifies [GAP1](gaps/GAP1-a-handoff-releases-the-tarball-only-after-every-gate.md); [TC689](gaps/GAP2-the-handoff-record-states-the-tarball-identity.case.test.ts) verifies [GAP2](gaps/GAP2-the-handoff-record-states-the-tarball-identity.md); [TC690](gaps/GAP3-confirm-compares-the-published-integrity-to-the-handoff.case.test.ts) verifies [GAP3](gaps/GAP3-confirm-compares-the-published-integrity-to-the-handoff.md); [TC691](gaps/GAP4-confirm-is-bound-to-the-successful-handoff-run.case.test.ts) verifies [GAP4](gaps/GAP4-confirm-is-bound-to-the-successful-handoff-run.md). They read the real workflow source: the jobs are checked structurally and the marked blocks run in a fake environment (a real tarball file, a record file), so the environment is faked and the behaviour is not. RED today (21 of 22 tests; the one GREEN is the existing invariant that stage-publishing needs prepare-publishing); validated 22/22 GREEN against a throwaway implementation, which is removed.

## Order

The collector `kaal/engineering/artifact-handoff` is cut from main. The DO needs the CHG62 blocks on main (the handoff reuses the tag precondition); until CHG62 is promoted, the DO is built against its collector by a SYNC at the DO, never by merging main into a PR branch. A WIRE of the workflow is separate with Kai's go; the first run and the manual publication are Kai's alone.

## Needs (stated, not solved here)

- PACKAGES: Pack must be runnable without Ship performing the registry operation, and the Ship precondition checks of #5101 reused as they are (no duplicate logic here).
- npmjs: after rc.0, trusted publisher configuration is the Owner's action on npmjs; Engineering never configures it.

## Out of scope

Any WIRE, tag, ruleset or publication; trusted publishing configuration; changing PACKAGES or HOSTS source.

## Amendment 1 - requested by the CPO on the PLAN (PR 5103, HOLD)

(1) The tarball is released only when its integrity equals the authorized artifact's; a mismatch is refused (GAP2, extended). (2) Confirm is bound to the actual successful handoff run, with its artifact downloaded by run id and the record's own run id checked, never a supplied `handoff.json` (new GAP4, TC691). (3) The record and Confirm keep the authorized registry, public access and dist-tag, and Confirm fails a different registry or dist-tag (GAP2 and GAP3, extended). (4) The detection claim is corrected: Confirm detects artifact substitution, not every bypass of the authorized path. The PLAN is not merged yet, so it is amended in place; the Cases above are the amended ones.

## Amendment 2 - CPO GO condition for the DO

The DO demonstrates that a successful non-handoff run (a stage or confirm run on main) is rejected by Confirm's run binding; the run is proven a handoff run by the `kaal-publishing-tarball` artifact it holds, not by path, branch and conclusion alone. The corresponding Case is part of the DO's check of TC691 and is stated here before the DO.
