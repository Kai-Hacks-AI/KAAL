# Shipping to npmjs

Use the verified Pack tarball as the input to npm publish. Confirm the package name and version, registry, access level and dist-tag with the consumer. npm defaults to `latest` when you omit the dist-tag, so pass the configured tag explicitly for a prerelease. Verify whether the version already exists before retrying a publish whose outcome is uncertain.

Use the consumer's approved registry authentication. An interactive publish can require a human 2FA step. An automated publish can use npm trusted publishing where the consumer has configured it. Treat registry authentication and release authorization as separate checks.

For the npm publishing config reader, supply the consumer root explicitly. It reads `.kaal/config/publishing.json` relative to that root and preserves consumer-owned fields.

| Field | Consumer setting |
|---|---|
| `registry` | HTTPS npm registry URL |
| `prereleaseDistTag` | npm dist-tag for a prerelease |

See [npm publish](https://docs.npmjs.com/cli/v11/commands/npm-publish/) and [trusted publishing](https://docs.npmjs.com/trusted-publishers/).

## Staging through KAAL PACKAGES

`kaal-packages ship <pack.json> --registry <url> --dist-tag <tag> --authorization <file> --policy <file> --protection <file> --repository <dir> --remote <repository of record> --tag-protection <file> --receipt <file>` stages exactly the packed tarball through HOSTS (`npm stage publish`). The policy names `mechanism: npmjs` and `release: staged`; there is no default dist-tag and no direct publish. `--receipt` writes the Ship receipt as soon as npm has answered.

`kaal-packages confirm <receipt> --registry <url> --dist-tag <tag> [--authorization <file>]` takes the **Ship receipt** (`receipt.json`) or the Pack receipt (`pack.json`), and says which in `detail.receiptKind`. The staged-release lifecycle consumes the Ship receipt: it binds the authorization (by digest), npm's staging answer and the artifact, and Confirm checks all three against each other and the registry. A Pack receipt describes the artifact only, so given `--authorization` it is UNKNOWN (the Ship evidence is missing); without one it compares the artifact alone, for a first publication made by hand. It reads the registry through HOSTS and compares it with the receipt: version, bytes and dist-tag, and the identities (`npmUser`, `trustedPublisher`, `approver`) against what the authorization declares. It only reads. `--expect staged` is always UNKNOWN, because the staging queue is not public.

## The trusted publisher declaration (Confirm)

The authorization declares the trusted publisher descriptively: `trustedPublisher: { provider, repository, workflow, ref, id?, oidcConfigId? }`.

**A staged release must declare the publisher it expects (REQ37).** For a delivery to a registry, `provider`, `repository`, `workflow` and `ref` are mandatory. Each must be meaningful text, which means not empty and not only whitespace. `provider` must be one of the correspondence table's own entries, and today that is `github-actions`. A display name such as `GitHub Actions` is not an alias, and neither is an inherited name such as `constructor`. Ship refuses any other authorization with FAIL before npm is asked, and the refusal names each missing or unusable part. For example:

```json
"trustedPublisher": { "provider": "github-actions", "repository": "Kai-Hacks-AI/KAAL", "workflow": "kaal-publishing.yml", "ref": "refs/heads/main" }
```

Confirm of a Ship receipt lists each of the four parts that is not declared as meaningful text as UNKNOWN in `detail.publisher` and in the report. This includes a part that is only whitespace or not text, and a `trustedPublisher` that is not a description. With no `--authorization` given, it also reports the binding as UNKNOWN and still names all four parts. It does not compare those parts, so Confirm is never PASS without all four. PACKAGES does not decide which repository, workflow or ref is the right one: the authorization declares them, and whether they match the actual publishing configuration is for the caller, Engineering, to check. A manual first publication, confirmed from its Pack receipt, is not covered by REQ37.

Confirm compares each part with what is observed and lists every part in `detail.publisher` (`part`, `declared`, `observed`, `verdict`, `reason`). The provider is established from the observations (who published the version, and the builder the provenance states) and then compared with the declared one; the repository, the workflow path and the ref come from the provenance that HOSTS `observeProvenance` reports, which must be bound to the published artifact (a subject digest equals the artifact's). `id` and `oidcConfigId` compare equal to what the registry states.

PASS needs every declared part to agree and the provenance to be authentic. Authenticity is established by a verifier the caller passes to the library entry, `confirm(receipt, args, { verifier })`, which is HOSTS' own `ProvenanceVerifier`; PACKAGES supplies none and the command line takes none. With no verifier, or one that cannot run, the result is UNKNOWN; a verifier that rejects the attestation is FAIL. A part no observation states is UNKNOWN and named, and a part that contradicts is FAIL. A provider the correspondence does not know is UNKNOWN, never guessed; another publishing target is another entry of the table in `publisher.ts`.


## The release tag gate (REQ34)

Ship delivers, to a registry or a local destination, only when the release tag stands for the authorized artifact. Before it asks any destination, it requires:

- the authorization names the source commit M as a full commit id (`sourceRevision`);
- the tag `<name>@<version>` resolves to M in the repository of record named with `--remote`, read as `verify package tag` reads it (a local clone alone is never authority);
- M is in the repository given with `--repository`, and is an ancestor of its `HEAD`, the revision that carries the delivery;
- the package content at M has the Pack receipt's identity, as bind establishes it;
- `--tag-protection` is Engineering's observation of the live tag ruleset, one JSON object: `{ outcome, repository, rulesetId, target, enforcement, covers, rules, bypassActors }`.
  - `repository` must equal the `--remote` exactly, `covers` the tag's ref, `target` `tag` and `enforcement` `active`.
  - `rules` must hold `update`, `deletion` and `non_fast_forward`, and `bypassActors` must be empty. Each field is judged; the stated outcome is never taken alone.

A contradicted condition is FAIL and missing or malformed evidence is UNKNOWN; FAIL takes precedence and every reason is named. The gate is `releaseGate` in `release-gate.ts`, usable on its own. It does not judge whether the package changed between M and the delivering revision: that is the dispatch guard of the consumer's publishing workflow, which refuses before anything is picked. Content Pick cannot select at M (for example a package whose build needs dependencies the export does not hold) is UNKNOWN.

## Verifying the release tag (apart from a delivery)

`kaal-packages verify package tag <repository> <name@version> --commit <M> --remote <repository of record>` verifies that the release tag exists and resolves to the expected source commit M, and nothing else. It reads the tags of the repository of record you name with `--remote` (a configured remote, a URL or a path) and judges there: PASS when the tag resolves to M (a lightweight or an annotated tag, peeled to its commit), FAIL when that read shows no such tag or another commit (the result names the expected and the observed commit), UNKNOWN when no repository of record is named or it cannot be read. A local clone alone, with or without a configured remote, is never authority. It creates no tag, takes no authorization and does not say whether M was authorized or publication may proceed: a PASS is evidence for whoever judges readiness, nothing more.
