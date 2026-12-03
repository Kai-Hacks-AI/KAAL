# Consumer publishing configuration

Supply the consumer root explicitly. Read its `.kaal/config/publishing.json`. Engineering uses `engineering/` as its root.

| Field | Consumer setting |
|---|---|
| `registry` | HTTPS npm registry URL |
| `prereleaseDistTag` | npm dist-tag requested for a prerelease |

PACKAGES defines these distribution fields. Each consumer chooses the values and may keep hosting-specific settings in its own section. The config reader preserves those settings for the consumer. Release Management authorizes delivery.
