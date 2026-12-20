---
id: GAP8
guid: 06d180b8-13c9-4f42-ab5a-f8e752bbbf36
---

# GAP8 - the tag correspondence is PACKAGES' check, reached through the tool boundary

**Current (collector):** the `# tag-begin` block resolves the release tag itself (`git rev-parse refs/tags/<tag>^{commit}`) in the local checkout and compares it with M. Since PACKAGES CHG35 (#5244, on main) the correspondence of a release tag and an expected source commit is PACKAGES' `verify package tag` (REQ36). That check is stricter: it reads the repository of record named by the caller, and an incomplete clone is UNKNOWN. The workflow repeats that logic in a weaker form.

**Target:** the block keeps only what is Engineering's: the identity of the authorization and the package (GAP5), the tag name derived from them, and the protected pattern. It asks PACKAGES for the correspondence through `packages-tool.sh verify package tag <checkout> <name@version> --commit <M> --remote <repository of record>`. The repository of record is `https://github.com/<github.repository of publishing.json>.git`. It reads PACKAGES' SHARES result and exit status together: `0:PASS` continues, `1:FAIL` and `2:UNKNOWN` stop staging with PACKAGES' report in the summary, and any other combination (no readable result, another exit) is ERROR and stops staging. Nothing outside that mapping reads as PASS. The block holds no `git rev-parse`, `ls-remote` or other resolution of a tag of its own.

A declaration only: no status and no Test Case pointer.
