---
id: REQ11
guid: ac37a07e-8492-4ec8-a9db-1164caab7141
---

An external run is commissioned by a run spec kept in the repository at `20-learnings/rehearsals/RH<n>/run-spec.json`, beside the rehearsal that holds its results. It names the definition (REQ10) and an explicit allow-list of packed tarballs, one entry each for BOOTS, SHARES, HOSTS, PACKAGES, TESTS, CONTROLS, GUARDS, REVIEWS, PLANS, CHANGES, LEARNS and GUIDES, public and private alike. An entry names the npm package name, the exact version and the SHA-256 digest of the tarball; an entry without a digest, or whose tarball does not exist, is run as UNKNOWN (not packed or not pinned), never skipped silently and never run from source.

The run spec states the scope rules: the agent installs only the allow-listed tarballs into a fresh consumer and never discovers packages by scanning the repository; anything outside the allow-list, legacy packages included, is out of scope, reported and never run; inside scope it discovers commands through each package's `bin` and help. The run spec is standalone: it carries written instructions (`instructions`) that an external agent can follow from the PR alone, without any other KAAL context: where the definition is, how to obtain and verify each tarball against its digest, to install only the allow-list into a fresh consumer, to run the arms and the conformance check, and how to record `run.json`. Results are never shipped. Each run is recorded under `runs/<YYMMDD-NN>/run.json` of that rehearsal and names the definition digest, the Skill digest and the tarball digests it ran.

**Verified by:** the run spec in the repository (`test-cases/REQ11-run_spec.test.ts`).
