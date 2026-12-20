---
id: REQ16
guid: 6d63413c-76dd-483a-9675-086daeadad8d
---

# REQ16 - A package declares itself a KAAL package

A package declares that it is a KAAL package in its own manifest, and PACKAGES defines the declaration. A consumer can list the packages that declare it under a folder through a public command, so KAAL packages and other packages can sit side by side. Nothing outside the manifest registers a package, so adding a package changes no list or workflow.
