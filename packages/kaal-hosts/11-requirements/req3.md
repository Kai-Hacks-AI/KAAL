---
id: REQ3
guid: 5eafbc2b-53b2-49c0-8659-a9e2a34be1f4
serves: [hosts/I2]
---

# REQ3 - The Publisher is the one authorized identity for release tags

The Publisher is a declared GitHub App whose only ability is `create-release-tag`, with a logo of its own. The library function `publisherIdentity({ declarations })` returns its result, and the `detail` of that result is the report (`kaal-hosts/publisher-identity@1`) with the App name, the App id, the abilities and the ruleset bypass actor derived from the id (`actor_id`, `actor_type: Integration`, `bypass_mode: always`). Until the Owner has recorded the App id the report says `appId: null` and `bypassActor: null`, which is what the declaration says and is a complete answer: the result passes, with the diagnostic `app-id-not-recorded`. A consumer reads `bypassActor: null` as no bypass actor to compare. HOSTS supplies the declaration and the report and checks them; whether an App with that id exists, is installed and holds the creation bypass is a fact of the Owner and GitHub, not a target of HOSTS, and a later Change that enables the Publisher states it as a block. A Publisher that is not valid has no report, only a failing result. A consumer that protects release tags reads the report in the result's `detail` and compares its ruleset's one creation bypass actor with it; HOSTS does not read or change any ruleset.

