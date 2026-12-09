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

`kaal-packages ship <pack.json> --registry <url> --dist-tag <tag> --authorization <file> --policy <file> --protection <file> --receipt <file>` stages exactly the packed tarball through HOSTS (`npm stage publish`). The policy names `mechanism: npmjs` and `release: staged`; there is no default dist-tag and no direct publish. `--receipt` writes the Ship receipt as soon as npm has answered.

`kaal-packages confirm <receipt> --registry <url> --dist-tag <tag> [--authorization <file>]` takes the **Ship receipt** (`receipt.json`) or the Pack receipt (`pack.json`), and says which in `detail.receiptKind`. The staged-release lifecycle consumes the Ship receipt: it binds the authorization (by digest), npm's staging answer and the artifact, and Confirm checks all three against each other and the registry. A Pack receipt describes the artifact only, so given `--authorization` it is UNKNOWN (the Ship evidence is missing); without one it compares the artifact alone, for a first publication made by hand. It reads the registry through HOSTS and compares it with the receipt: version, bytes and dist-tag, and the identities (`npmUser`, `trustedPublisher`, `approver`) against what the authorization declares. It only reads. `--expect staged` is always UNKNOWN, because the staging queue is not public.
