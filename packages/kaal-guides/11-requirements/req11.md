---
id: REQ11
guid: d494b229-46fb-448e-b08a-1a53491a5a2a
---

# REQ11 - A first publication follows one runbook standard

The Skill states how a package's first publication to npmjs is done and recorded: manual by the Owner from the exact Pack artifact for a new package only (rc.1 and every later release of an existing package go through the staging workflow, with no manual fallback), with the Owner's durable authorization of that tarball kept as `authorization.json` in the package's `02-releases/<major>/<minor>/<patch>/<prerelease>/` (RELEASES' place) before the tag and the publish; the state afterwards that Engineering's bounded first-publication policy accepts, as data a check can read (a release-process policy, not a claim about how npmjs behaves); the later dist-tag rules left to Engineering's publishing workflow; and trusted publishing configured only after the package exists. It references Engineering's publishing workflow and PACKAGES' Ship and Confirm and restates neither. The requirement Case is added by the DO.
