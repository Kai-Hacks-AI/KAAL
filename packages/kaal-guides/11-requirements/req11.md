---
id: REQ11
guid: d494b229-46fb-448e-b08a-1a53491a5a2a
---

# REQ11 - A first publication follows one runbook standard

The Skill states how a package's first publication to npmjs is done and recorded: manual by the Owner from the exact Pack artifact, with the Owner's durable authorization of that tarball kept in the package's `14-operations/releases/<version>/` before the tag and the publish; the expected registry state afterwards (`0.0.0-stage` and the release, `latest` and `next` both on the release) as data a check can read; `--tag next` leaving `latest` untouched from the second publication on; and trusted publishing configured only after the package exists. It references Engineering's publishing workflow and PACKAGES' Ship and Confirm and restates neither. The requirement Case is added by the DO.
