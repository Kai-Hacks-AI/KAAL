---
id: REQ4
guid: 7acd1da9-b3e2-4356-9cec-96f612f45f30
serves: [hosts/I2]
---

# REQ4 - The Publisher authenticates as its declared App

Before the Publisher uses any token, HOSTS proves who it is. It signs an App JWT with the key it is given in `KAAL_PUBLISHER_KEY` (never a file it reads, never printed, never in an error). It refuses when GitHub reports an App id other than the declared one, when the installation's permissions are wider than the one the ability `create-release-tag` needs (contents write, plus metadata read), and when there is no key. Only then does it ask for an installation token narrowed to the one repository and to that one permission. The token exists in memory only, for the one operation.
