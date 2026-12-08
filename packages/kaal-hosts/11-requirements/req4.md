---
id: REQ4
guid: 7acd1da9-b3e2-4356-9cec-96f612f45f30
serves: [hosts/I2]
---

# REQ4 - HOSTS authenticates as any declared App

HOSTS offers one reusable operation that authenticates as a declared GitHub App. It is not written for one consumer: the Publisher is only a declaration that this operation reads. Before any token is used, HOSTS proves who the App is. It signs an App JWT with the production key it is given in `KAAL_APP_KEY` (never read from a file, never printed, never in an error). It refuses when GitHub reports an App id other than the declared one, when the installation holds more than the permission the App's declared ability needs (for `create-release-tag`: contents write and metadata read), and when the App id is not yet recorded. With no key the outcome is UNKNOWN. Only then does it ask for an installation token narrowed to the one repository and the one permission, held in memory for the one operation.

The GitHub API origin is not free, and test credentials are kept apart from production ones. `KAAL_APP_KEY` is used only with `https://api.github.com`. A loopback origin (`127.0.0.1`, `localhost`, `[::1]`) is accepted only with a separate test key in `KAAL_APP_KEY_TEST`, and the production key is then never read: a production key present with a loopback origin and no test key is refused. Any other origin is refused before anything is signed. A redirect is never followed: it is refused, so no credential can leave for another origin.

What GitHub answers is told apart by what it establishes. An answer that establishes a negative is a finding: GitHub rejects the App's credential, reports no installation on the repository, or refuses the token. GitHub being unavailable, or answering with a server error or any status the contract does not expect, is missing evidence and is UNKNOWN, with nothing written. HOSTS being unable to reach GitHub at all is an execution error, the library throwing `Unreachable`, never a finding and never a pass. Neither a key nor a token appears in any of these results.
