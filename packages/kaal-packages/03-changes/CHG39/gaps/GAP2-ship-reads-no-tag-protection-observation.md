---
id: GAP2
guid: 2b6cb85e-0c5e-4c81-a9c9-5bdb6ddb1ed4
targets: [4e0a3564-38d8-40d7-8080-effd638dd127]
---

# GAP2 - Ship reads no observation of the release tag's protection

**Current (main):** Ship's only protection input is `--protection`, the evidence of the policy's destination protections. Nothing shows Ship that the release tag cannot be moved or deleted. Engineering's tag-protection block (CHG62) judges the live ruleset in the workflow and hands Ship nothing.

**Target:** Ship reads Engineering's observation of the live tag ruleset as `--tag-protection <file>`, in the shape settled by CHG35 and CHG62 (BLK1): `{outcome, repository, rulesetId, target, enforcement, covers, rules, bypassActors}`, with `repository` the one field added (D5). Ship judges every field against the repository of record and the tag it checked, and never takes the stated outcome alone:
- `repository` must equal exactly the `--remote` Ship verified the tag in;
- `covers` must equal `refs/tags/<name>@<version>`;
- `rulesetId` must be a positive integer;
- `target` must be `tag`, and `enforcement` must be `active`;
- `rules` must include `update`, `deletion` and `non_fast_forward`;
- `bypassActors` must be empty.

A contradiction, or a stated FAIL, is FAIL. A missing or unreadable observation, one that is not exactly one JSON object, a stated outcome other than PASS or FAIL, or a missing or malformed `repository`, `rulesetId`, `target`, `enforcement`, `covers`, `rules` or `bypassActors` is UNKNOWN, never inferred protection. Ship calls no API: reading GitHub stays Engineering's and HOSTS'.

A declaration only: no status and no Test Case pointer.
