---
id: RT2
guid: e57aacd6-227e-4873-8e3c-bff67a0789c2
---

# RT2 - Pick dereferenced links inside a bundled library (PACKAGES CHG14 DO #4127, 12-06)

**What happened.** The first CHG14 DO copied a bundled dependency into the staged build in a way that dereferenced its links, so the packed file set depended on what the links pointed at, not on the library. PACKAGES found it before merge. Facts as relayed by PACKAGES' finding; PACKAGES confirms the details.

**Why it repeats.** The Cases used a library of plain files. A build that follows a link can pull content from outside the package into a tarball.

**Where it is caught (lane, family).**
- Station **10 integrating**, family **KAAL tests**: a negative Case (owner PACKAGES) with a bundled-library fixture that holds a link: nothing from outside the package root reaches the staged output, and an escaping link is refused, never followed.
- Station **20 testing**, family **KAAL controls**: judge the packed file list of every package for entries that come neither from the package nor from its declared bundled dependencies.
