# PLAN - Make KAAL BOOTS publishable as 0.0.1-rc.0

## Intent

A first public `@kaihacksai/kaal-boots@0.0.1-rc.0` can be published to npmjs by its Owner without package-metadata surprises, and its Case follows the Case standard.

## Current and target

The [publish readiness trial](https://github.com/Kai-Hacks-AI/KAAL/pull/3870) found a clean tarball and no code blocker, and three small blockers. The package has no `publishConfig.access`, so a scoped publish would be restricted. It has no `repository`, `homepage` or `bugs`, so npmjs and provenance cannot link back. It declares no intent headline or mnemonic. Its Case TC1 sits one folder below REQ1 and its docs store reverse links to it, against the Case standard of [TESTS #3872](https://github.com/Kai-Hacks-AI/KAAL/pull/3872): a Case sits beside its target and only `verifies` points outward.

Target: `package.json` declares public access and the repository fields. `10-intent/intent.md` states the intent headline, with the BOOTS mnemonic: Bring Organized Onboarding To Systems. BOOTS is the registry of CASE (Capabilities, Agents, Skills, Exchanges). TC1 sits beside REQ1. `req1.md` and `requirements.md` carry no link to TC1. Publication stays with the Owner, on dist-tag `next`; this Change does not publish.

## Test Case

Pack BOOTS and read the packed `package.json`: `publishConfig.access` is `public` and `repository`, `homepage` and `bugs` point to this repository and package folder. Find `10-intent/intent.md` with an id, a headline and the mnemonic. Find TC1 beside REQ1 with `verifies` naming REQ1's guid, and find no file under `kaal-boots` that links from a requirement to a Case. TC1 still passes on Node 24.

## Scope

Metadata, intent and mnemonic and Case placement only. TypeScript source in `13-source`, CASE ownership and `kaal --help` follow as separate PLANs.
