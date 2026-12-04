# Shipping to npmjs

Use the verified Pack tarball as the input to npm publish. Confirm the package name and version, registry, access level and dist-tag with the consumer. npm defaults to `latest` when you omit the dist-tag, so pass the configured tag explicitly for a prerelease. Verify whether the version already exists before retrying a publish whose outcome is uncertain.

Use the consumer's approved registry authentication. An interactive publish can require a human 2FA step. An automated publish can use npm trusted publishing where the consumer has configured it. Treat registry authentication and release authorization as separate checks.

For the npm publishing config reader, supply the consumer root explicitly. It reads `.kaal/config/publishing.json` relative to that root and preserves consumer-owned fields.

| Field | Consumer setting |
|---|---|
| `registry` | HTTPS npm registry URL |
| `prereleaseDistTag` | npm dist-tag for a prerelease |

See [npm publish](https://docs.npmjs.com/cli/v11/commands/npm-publish/) and [trusted publishing](https://docs.npmjs.com/trusted-publishers/).
