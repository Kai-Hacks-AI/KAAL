---
id: REQ3
guid: 5eafbc2b-53b2-49c0-8659-a9e2a34be1f4
serves: [hosts/I2]
---

# REQ3 - Any declared GitHub App has an identity a consumer can compare

HOSTS knows no particular App. The library function `appIdentity({ app, declarations })` returns its result for any App declared in the folder the caller passes, and the `detail` of that result is the report (`kaal-hosts/app-identity@1`) with the App name, the App id, the abilities and the ruleset bypass actor derived from the id (`actor_id`, `actor_type: Integration`, `bypass_mode: always`). `declarations` is required: HOSTS ships none, and a call without it throws `HostsError` with `code: 'DECLARATIONS_REQUIRED'`. Until the Owner has recorded an App id the report says `appId: null` and `bypassActor: null`, which is what the declaration says and is a complete answer: the result passes, with the diagnostic `app-id-not-recorded`. A consumer reads `bypassActor: null` as no bypass actor to compare. HOSTS supplies the report and checks the declaration against REQ2; whether an App with that id exists, is installed and holds a bypass is a fact of the Owner and GitHub, not a target of HOSTS. A declaration that is not valid has no report, only a failing result. Which App is the authorized actor for what, and any rule beyond REQ2, belongs to the consumer that declares it; a consumer that protects refs reads the report in the result's `detail` and compares its ruleset's bypass actor with it. HOSTS does not read or change any ruleset.
