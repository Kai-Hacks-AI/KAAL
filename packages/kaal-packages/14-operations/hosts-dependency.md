# Consuming HOSTS before it is on npmjs

Ship and Confirm reach npmjs through HOSTS (`viewPackage`, `fetchTarball`, `stagePublish`, `observeProvenance`). PACKAGES consumes `@kaihacksai/kaal-hosts` as a **bundled dependency** installed from the verified local tarball, the pattern of [shares-dependency.md](shares-dependency.md): the tarball sits at `vendor/kaihacksai-kaal-hosts-0.0.1-rc.2.tgz` (force-added), the manifest names the plain version and lists it in `bundleDependencies`, and the lock records the vendored `file:` resolution.

The vendored tarball is built from the HOSTS source at main content commit `2176ac7ac953b7e364ae67b907045e1d2357fae4` (HOSTS declares `0.0.1-rc.2` there, #4795), with Pick and Pack of PACKAGES, and is identified by its digest, not by its version string. A released tag is frozen, so the earlier `0.0.1-rc.0` bundle is replaced, never reused under a newer name:

- tarball integrity `sha512-9uhAyY1t2YPety603Fgq6Sk5R1dHcwubOvFTAS4NTmppfcJOeV/f7L4MYdXeHIzPLIqvqz2prIKUQ/E3wIZEtA==`
- content integrity `sha512-hU1PYubjJHBKICQ+FxwtRgMOW1MbYHwWv4MZLdODQy2B2I8AUhe2LtsbJ4eP0AligCHwK9Nc0TJFSN8rFN5tag==`

Pick gives the same content integrity from a Git archive of that commit and from a checkout of it. When HOSTS is published, replace the `file:` spec with the published version, delete the tarball, and refresh the lock.
