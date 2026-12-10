# GitHub release protection

When a consumer uses GitHub release tags, identify the configured repository and tag pattern and verify that the tag resolves to the intended release commit. Inspect the active rulesets that match the release tag. Check restrictions on creation, updates and deletion against the consumer's policy, including every relevant bypass.

A bypass applies to the ruleset that grants it. If an actor may create a tag but must be unable to move or delete it, check that the combined rulesets enforce that distinction. In a controlled trial, check that the authorized actor can create a matching tag, the unauthorized actor cannot, and prohibited updates and deletions are rejected.

See [GitHub ruleset rules](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets).
