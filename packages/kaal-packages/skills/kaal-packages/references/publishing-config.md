# Consumer publishing configuration

Supply the consumer root explicitly. Read its `.kaal/config/publishing.json`. Engineering uses `engineering/` as its root.

| Field | Consumer setting |
|---|---|
| `repository` | Repository whose publishing ruleset the consumer uses |
| `registry` | HTTPS npm registry URL |
| `releaseTagPattern` | GitHub ruleset's full release tag ref pattern |
| `prereleaseDistTag` | npm dist-tag requested for a prerelease |

PACKAGES defines this format. Each consumer chooses the values. The configured tag pattern describes the intended GitHub rule. Release Management authorizes delivery.
