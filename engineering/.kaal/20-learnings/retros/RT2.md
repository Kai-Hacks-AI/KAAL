---
id: RT2
guid: a2fa3b25-3758-4bd6-83e3-53bebf7724d4
---

# RT2 - Pick dereferenced links inside a bundled library (PACKAGES CHG14 DO #4127, 12-06)

**What happened.** The first CHG14 DO copied a bundled dependency into the staged build in a way that dereferenced its links, so the packed file set depended on what the links pointed at, not on the library. PACKAGES found it before merge. Facts as relayed by PACKAGES' finding; PACKAGES confirms the details.

**Why it repeats.** The Cases covered a library with plain files; none had a link in it. A build that follows a link can pull content from outside the package into a tarball.

**Remedy.**
- **Tests** (owner PACKAGES): a negative Case with a bundled-library fixture that holds a link: the staged output keeps no content from outside the package root, and an escaping link is refused, never followed.
- **Controls** (owner CONTROLS, judge): judge the packed file list for entries that do not come from the package or its declared bundled dependencies.
- **Guards** (owner Engineering wires, GUARDS carries): run Pick's refuse-on-link finding at the pre-publish boundary, so a tarball with such content cannot be shipped even if a Case was missed.
