---
id: REQ26
guid: 381463fe-edb9-4ce7-b383-802942ce2a7a
---

# REQ26 - The evidence of a release lives in the package and is not shipped

The authorization, the Ship receipt and the Confirm evidence of one release live in the release's own folder of the package, `02-releases/<major>/<minor>/<patch>/[<prerelease>/]`, kept in the repository. They are not part of the shipped package: a package that would ship them is not ready to pack.
