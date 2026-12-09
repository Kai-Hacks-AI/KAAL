# PLAN - A first publication follows one runbook standard

## Intent

Kai (CTO, 2026-12-09): SHARES 0.0.1-rc.0 was the second first publication done by hand, and each exposed the same gaps: the Owner's authorization was not kept anywhere durable, the registry state afterwards (a `0.0.0-stage` version, `latest` on a release candidate) was a surprise, and Confirm had no way to tell a first publication from any other. Engineering CHG30 now defines the bounded policy for that. HOSTS recorded all three as discrepancies in `14-operations/release-readiness.md`. The first publication of a package cannot be automated: a trusted publisher can only be configured on a package that already exists. So it needs a standard of its own, written once, so that the next package does not rediscover it.

GUIDES owns guidance (agent-facing how-to, on top of what other capabilities decide). This Change adds that guidance. It decides no publishing mechanism.

## What is authoritative, and what this Change owes it

The first-publication contract is not GUIDES'. It is two Changes in flight, and this standard follows them and restates neither:

- Engineering [CHG30](../../../../engineering/.kaal/02-changes/CHG30/plan.md) (#4555, on top of CHG28's `kaal-publishing.yml`): the authorization (`authorization.json`) names a `sourceRevision` and may declare `firstPublication: true`; Confirm accepts the first-publication state only under the **bounded release policy** it states in `engineering/.kaal/config/publishing.json` (`firstPublication`, `placeholderVersion`), and the receipt must agree.
- PACKAGES [CHG28](../../../kaal-packages/03-changes/CHG28/plan.md) (#4557): Ship's receipt (`receipt.json`, carrying the authorization's `sourceRevision` and `firstPublication` as given) and the package folder `02-releases/<major>/<minor>/<patch>/<prerelease>/` with `authorization.json`, `receipt.json` and `confirm.json`.
- Also referenced: PACKAGES `shipping.md` and `shipping-npmjs.md` (Ship and Confirm), HOSTS [CHG18](../../../kaal-hosts/02-changes/CHG18/plan.md) (the npmjs abstraction), and HOSTS' `14-operations/release-readiness.md` (the rc.0 record this standard generalises).

Where this PLAN's first version (#4556) named other file or field names (`authorization.md`, `revision`, `destination`), the two Changes above win, and those names are withdrawn here.

## Current and target

Current: no standard. Each first publication gets a one-off runbook in the project files, the Owner's authorization lives in chat, and the registry's state afterwards is checked by whoever remembers to.

Target, [REQ11](../../11-requirements/req11.md) (new): the Skill carries a reference `first-publication.md` and an authorization template (`assets/first-publication-authorization.json`). The standard is a **runbook for the Owner and an agent**, in this order:

1. **A manual first publication is valid for a NEW package only,** by the Owner, from the exact artifact Pack produced at a named main commit. A trusted publisher can only be configured on a package that already exists, so nothing else can do the first one. **rc.1 and every later release of an existing package go through the npmjs staging workflow (Engineering CHG28), with no manual fallback.** Missing or inconclusive preflight evidence blocks staging; the answer is to supply the evidence, never to publish by hand.
2. **Durable authorization before the tag and the publish.** The Owner's authorization of the exact tarball is the file `authorization.json` in the package's `02-releases/<major>/<minor>/<patch>/<prerelease>/`, committed on main before anything is tagged or published. The template carries the fields the authoritative contracts name (`name`, `version`, `integrity`, `distTag`, `registry`, `sourceRevision`, `firstPublication: true`), plus `authorizedBy` and `authorizedAt`, so the same record serves the later workflow. Chat is not a record. (That is RELEASES' release place, decided in RELEASES [CHG2](../../../kaal-releases/02-changes/CHG2/plan.md), on main: a package's release is `release.md` with its Case in a nested SemVer folder, for example `02-releases/0/0/1/rc.0/`, a stable release in the patch folder. The three evidence files sit beside `release.md`. `14-operations/releases/<version>/`, which PACKAGES CHG28 and Engineering CHG30 name, is superseded by RELEASES' decision; aligning those two PLANs is theirs, and BLK2 waits for it.)
3. **The expected state afterwards is the policy's, not a claim about npmjs.** The runbook states the state Engineering's bounded first-publication policy accepts (the placeholder version and the release; the named dist-tag and `latest` on the release) as data a check can read, and says that it is a release-process policy: what was observed on HOSTS and SHARES rc.0 is recorded in their records, and its cause is not established and not relied on. Anything outside the policy is a discrepancy the record names.
4. **From the second publication on, the dist-tag rules of CHG28 apply** (`--tag next` for a prerelease, `latest` untouched). They are not restated.
5. **Trusted publishing is configured only after the package exists,** stage-only as CHG28 item 4 states, The Owner's declaration of the trusted publisher is an authorization, not verification that it is configured: the two are kept apart, and the runbook records the declaration as one and the verification, where there is one, as the other. rc.1 is the first run through the workflow.
6. **The record after the publish** is `receipt.json` and `confirm.json` in the same release folder, kept whatever Confirm said, with every discrepancy and the Owner's disposition. Who writes them is PACKAGES' and Engineering's (CHG28, CHG30), not this standard's.

The reference points at those Changes by name and states no field list of its own beyond the template. When a contract changes, the reference and template change with it by an amendment, never the other way round.

## The flow, and what each step establishes (amendment 3, Kai 2026-12-09)

Verified on 2026-12-09 against the npm CLI source, the live registry and the khai-cvi workflow (Kai-Hacks-AI/KHAI `.github/workflows/publish-khai-cvi.yml`, the worked example: owner-actor check, tag on main, build, pack, install test, then `npm stage publish <tgz> --tag <tag> --access public` through GitHub Actions OIDC; it has no preflight, and its log masks the integrity, so the record keeps its own sha512). What is observable decides what any gate may claim:

| When | Observable | Not observable |
|---|---|---|
| Before staging | the packument: versions, dist-tags, times, the placeholder version marked `stub: true` | the trusted-publisher configuration (the registry answers 401), the stage queue (401) |
| The stage response | npmjs accepted the GitHub OIDC identity for **that operation** and returned a stage id | the rest of the trusted-publisher configuration: a successful stage is not a verification of it |
| After the Owner approves on npmjs | `_npmUser` (GitHub Actions), `trustedPublisher` (`id`, `oidcConfigId`) and `approver` on the version, plus integrity and dist-tags | whether any setting other than the one used was configured |

The flow, in order: (1) dispatch of the workflow; (2) stage through GitHub Actions OIDC; (3) **the staging receipt is preserved at once**, whatever happens next (CHG30 item 5 and PACKAGES CHG28 hold this, and it never waits for a Confirm PASS); (4) the Owner approves on npmjs (2FA, never OIDC); (5) Confirm through public observations only: the published artifact (integrity, version, dist-tags) and the observed identities (`trustedPublisher`, `approver`) are compared with the authorization wherever they are publicly observable. The mere presence of `trustedPublisher` and `approver` is not enough. What Confirm compares, and the authorization field that carries each identity, are Engineering's (CHG30) and PACKAGES' (CHG28); GUIDES names no field, and the five Changes are the whole scope.

Rules the standard states, not decides: the Owner configures the trusted publisher, stage-only, after a new package's first manual publication; the runbook uses no Owner credential and leaves no persistent token behind; a preflight gates only the public facts above, and never claims to have verified the trusted-publisher configuration.

## Blocks (the dependency on the contracts, reconsidered at the CPO's review)

The first version treated the contracts as a handed-over need and read CHG28's text from a Case. Both were wrong: a runbook written against unsettled field names would be rewritten, and a Case that parses another capability's PLAN breaks when it moves. The standard now waits for the contracts to be delivered, as a block.

| Block | Need | Role | Case |
|---|---|---|---|
| BLK1 | The authorization names `sourceRevision` and declares `firstPublication`, and Confirm applies the bounded policy (Engineering CHG30: TC601, TC602) | Engineering | TC46 |
| BLK2 | The Ship receipt and the evidence folder at RELEASES' place `02-releases/<major>/<minor>/<patch>/<prerelease>/` (PACKAGES CHG28: TC70, TC71, once it names that place) | PACKAGES | TC47 |

Each block Case reads a supplied Observer report (`KAAL_OBSERVER_REPORT`, bound to `KAAL_OBSERVED_COMMIT`) and never launches the Observer: GREEN only when the report is complete and the supplier's Cases are GREEN at a commit on main that holds them; anything missing is UNKNOWN. This Change is BLOCKED as a whole until both read GREEN. The supplier Cases are Change Cases that die with their Changes, so the blocks bind to the commit where they were observed, as CHG7's BLK1 did for CHG5.

## Gap

| Id | What | Case |
|---|---|---|
| GAP1 | no first-publication standard, no authorization template | TC45 |

TC45 reads the Skill's files and judges structure, not wording: the reference and the template exist; the template is JSON with the keys above; the reference's `expected-state` data block parses; the Skill still validates (TC12, unchanged). It does not read any other capability's PLAN. Whether the template agrees with the contracts is settled when the DO starts, against what is then on main (the blocks make sure it is there). RED today: neither file exists.

## DO

Starts only when BLK1 and BLK2 are GREEN. Reads the contracts as they are on main, then adds REQ11 with its requirement Case, the reference and the template to `13-source/skills/kaal-guides` (the Skill is LASER-shaped: `references/`, `assets/`), the Skill's pointer to the reference, and TC45 GREEN. If main's contracts differ from this PLAN's list of fields, the DO stops and a narrow amendment comes first. If the first publication is wanted verified by a command rather than a Case, that is a separate Change (a `verify` of a `releases/<version>/` folder), not this one.

## Out of scope

Any change to PACKAGES, Engineering or HOSTS, the trusted-publisher settings, any WIRE, ruleset, publication or eval run. Rewriting HOSTS' or SHARES' records: they stay as written.
