---
id: GAP3
guid: e29f18fc-55b2-4229-b1f9-fea5a1af7b0f
targets: [15cd9da4-122c-4924-9dc4-583cf93827e8]
---

# GAP3 - `verify dist` checks a distribution against its manifest and the common rules

**Current:** Nothing judges what is distributed against the package's own manifest and a common set of rules. Pack verifies that the tarball equals Pick's selection and nothing more.

**Target:** `kaal-packages verify dist <prepared-dist-or-archive> [--skill-verifier <command>]` runs the distribution suite (one `node:test` file, one test per rule, the subject as its parameter) and answers one SHARES result whose `detail.rules` lists `{rule, status, detail}`: `manifest-complete` (every declared `files` entry and `bin` is present), `identity` (the `identity.json` digest equals the recomputed one), `no-development-content` (no development folder, TypeScript runtime source, source verification or path named `dist` ships), `bin-placement` (with Skills, every `bin` lies inside a Skill's `scripts/`; with no Skill, at package level and outside every development folder), `single-skill` (with exactly one Skill, nothing outside it beyond essential metadata, the manifest, README, licence, `AGENTS.md` and the identity), `evals-kept`, `dependencies-ordinary`, `no-file-or-os-handling`, `guides` and `self-check`. `guides` applies only when Skills exist. The consumer supplies GUIDES' location-based verifier as a command (`--skill-verifier`, called with the location of one Skill and answering a SHARES result). The suite runs it fresh on each Skill location in the prepared `dist`, and on each Skill of an archive after extracting it, and reuses no earlier result. It is PASS when every Skill is verified and PASS, FAIL when any verification is FAIL, and UNKNOWN when no verifier is supplied, it is unavailable, or a result is an ERROR execution. PACKAGES has no hard runtime dependency on GUIDES and does not restate the LASER convention. `self-check` is evaluated on an archive by installing it in a clean consumer and running the self-check the manifest declares; on a prepared `dist`, and for a package that declares none, it is UNKNOWN. The suite does not execute the subject's own Cases.

A declaration only: no status and no Case pointer.
