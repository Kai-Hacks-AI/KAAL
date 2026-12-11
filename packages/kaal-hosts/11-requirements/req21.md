---
id: REQ21
guid: 0ea8b099-915b-4181-9624-490b6db4294a
serves: [hosts/I2]
---

# REQ21 - The package declares one version, the same in its manifest and its lockfile

HOSTS declares the version of its own package and decides no release. `package.json` and `package-lock.json` (the root entry and the `packages[""]` entry) state the same SemVer version, so the artifact packed from a commit names the version that commit declares. HOSTS does not decide which commit is a release: the revision a release is packed from is named by the authorization that Engineering and the Owner keep, never by HOSTS.

At the commit of CHG27 the declared version is `0.0.1-rc.2`; `0.0.1-rc.1` is frozen by its tag and is not changed. A later commit declares a later version when HOSTS' own Change says so.
