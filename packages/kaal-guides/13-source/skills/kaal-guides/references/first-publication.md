# First publication of a package

How the first npmjs publication of a **new** package is done and recorded. The rules belong to other capabilities and are referenced, not restated: Engineering's publishing workflow and its first-publication policy (CHG28, CHG30, `engineering/.kaal/config/publishing.json`), PACKAGES' Ship and Confirm (CHG28), RELEASES' release place (`02-releases`, CHG2), and HOSTS' npmjs abstraction (CHG18). When one of them changes, this page changes with it.

## When this applies

Only to a package that does not exist on npmjs yet. A trusted publisher can be configured only on a package that exists, so nothing else can do the first publication. rc.1 and every later release of an existing package go through the staging workflow, with no manual fallback. Missing or inconclusive preflight evidence blocks staging; supply the evidence, never publish by hand.

## Order

1. **Pack at a named main commit.** The Owner publishes the exact tarball Pack produced from that commit. Nothing is rebuilt.
2. **Authorization first.** Copy `assets/first-publication-authorization.json` to `authorization.json` in the release folder `packages/<name>/02-releases/<major>/<minor>/<patch>/<prerelease>/`, fill every field (the tarball integrity, the `sourceRevision`, `firstPublication: true`, who and when), and commit it on main before anything is tagged or published. Chat is not a record.
3. **Tag and publish by hand** from that tarball, with the dist-tag the authorization names. No credential or token is kept afterwards.
4. **Record.** Add `receipt.json` and `confirm.json` beside the authorization, whatever Confirm said, with every discrepancy and the Owner's disposition. PACKAGES' Ship writes the receipt and Confirm the result; the release folder is where they live.
5. **Configure the trusted publisher** (stage-only) on npmjs only after the package exists and Confirm accepted the first publication. The Owner's declaration that it is configured is an authorization; verifying the configuration is a separate act. A successful stage shows only that npmjs accepted the OIDC identity for that operation, not the whole configuration.

## Expected state after the first publication

This is the bounded release policy of Engineering's workflow, not a claim about how npmjs behaves. What was seen on earlier packages, and its unconfirmed cause, is recorded in their release records and is not relied on here. The policy accepts exactly this, and anything else is a discrepancy the record names:

```json expected-state
{ "versions": ["0.0.0-stage", "<release>"], "distTags": { "latest": "<release>", "next": "<release>" } }
```

## What is observable

| When | Observable | Not observable |
|---|---|---|
| Before staging | the packument: versions, dist-tags, times, the placeholder marked as a stub | the trusted-publisher configuration, the stage queue |
| The stage response | npmjs accepted the OIDC identity for that operation, and a stage id | the rest of the trusted-publisher configuration |
| After the Owner approves on npmjs | `_npmUser`, `trustedPublisher`, `approver`, integrity, dist-tags | any setting other than the one used |

Confirm compares the published artifact and the observed identities with the authorization wherever they are publicly observable. The presence of `trustedPublisher` and `approver` alone is not enough. The khai-cvi workflow (`Kai-Hacks-AI/KHAI`, `publish-khai-cvi.yml`) is the worked example of staging through GitHub Actions OIDC with the Owner approving on npmjs.
