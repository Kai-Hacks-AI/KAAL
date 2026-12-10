# First publication of a package

How the first npmjs publication of a **new** package is done and recorded. The rules belong to other capabilities and are referenced, not restated: Engineering's publishing workflow and its first-publication policy (CHG28, CHG30, `engineering/.kaal/config/publishing.json`), PACKAGES' Ship and Confirm (CHG28), RELEASES' release place (`02-releases`, CHG2), and HOSTS' npmjs abstraction (CHG18). When one of them changes, this page changes with it.

## When this applies

Only to a package that does not exist on npmjs yet. A trusted publisher can be configured only on a package that exists, so nothing else can do the first publication. rc.1 and every later release of an existing package go through the staging workflow and its Ship receipt, with no manual fallback and no locally initiated publish. Missing or inconclusive preflight evidence blocks staging; supply the evidence, never publish by hand.

## Order

1. **Pack at a named main commit.** The Owner publishes the exact tarball Pack produced from that commit. Nothing is rebuilt.
2. **Authorization first.** Copy `assets/first-publication-authorization.json` to `authorization.json` in the release folder `packages/<name>/02-releases/<major>/<minor>/<patch>/<prerelease>/`, fill every field (the tarball integrity, the `sourceRevision`, `firstPublication: true`, who and when), and commit it on main before anything is tagged or published. Chat is not a record.
3. **Publish by a locally initiated npm command.** "Manual" means exactly this: the Owner, or a local agent the Owner authorized for this one command, runs `npm publish` on the authorized tarball from a local machine, with the dist-tag the authorization names, and tags the release. It is not Ship and it is not the staging workflow. No credential or token is kept afterwards.
4. **Record, without a second publication and without invented evidence.** The actual response of the npm command is the receipt evidence of a manual first publication (Owner, 2026-12-10). Keep it verbatim, unedited and durably, in the release folder, as `npm-response.txt`, committed on main with the record. (Nothing on main names this file; the name is GUIDES' proposal and PACKAGES and RELEASES may rename it.) Ship is not run to manufacture a receipt: it only stages, so it would be a second publication, and its `receipt.json` is Ship's own immutable record, never written for a publication Ship did not perform. Confirm (PACKAGES) stays independent: it runs read-only against the registry from the Pack receipt and the authorization and writes `confirm.json`, whose trace links both by digest; it does not read or trust `npm-response.txt`. Every discrepancy and the Owner's disposition go in the same pull request.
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
