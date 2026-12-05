---
id: REQ4
guid: 7acd1da9-b3e2-4356-9cec-96f612f45f30
serves: [hosts/I2]
---

# REQ4 - HOSTS authenticates as any declared App

HOSTS offers one reusable operation that authenticates as a declared GitHub App. It is not written for one consumer: the Publisher is only a declaration that this operation reads. Before any token is used, HOSTS proves who the App is. It signs an App JWT with the key it is given in `KAAL_APP_KEY` (never read from a file, never printed, never in an error). It refuses when GitHub reports an App id other than the declared one, when the installation holds more than the permission the App's declared ability needs (for `create-release-tag`: contents write and metadata read), and when the App id is not yet recorded. With no key the outcome is UNKNOWN. Only then does it ask for an installation token narrowed to the one repository and the one permission, held in memory for the one operation.

The GitHub API origin is not free: it is `https://api.github.com`, or a loopback origin (`127.0.0.1`, `localhost`, `[::1]`) for tests. Any other origin is refused before anything is signed, so no credential can be sent to an untrusted destination.
