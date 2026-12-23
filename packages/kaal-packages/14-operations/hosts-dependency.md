# Consuming HOSTS before it is on npmjs

Ship and Confirm reach npmjs through HOSTS (`viewPackage`, `fetchTarball`, `stagePublish`, `observeProvenance`). PACKAGES consumes `@kaihacksai/kaal-hosts` as a **bundled dependency** installed from the verified local tarball. This is the pattern of [shares-dependency.md](shares-dependency.md):
- the tarball sits at `vendor/kaihacksai-kaal-hosts-0.0.1-rc.2.tgz` (force-added);
- the manifest names the plain version and lists it in `bundleDependencies`;
- the lock records the vendored `file:` resolution.

## The bundled source

The vendored tarball is built from the HOSTS source at main source commit `002888f78f58e2c7301bee58a43790a67cf98b86` (#5277), whose HOSTS tree `5affad432568ec2bffe17c72c76258183fa6e934` is the tree of `packages/kaal-hosts` there. That source carries HOSTS CHG28, so `observeProvenance` reports the `source` a provenance statement names, and also CHG29 and CHG30 (PACKAGES CHG37).

It is built with Pick and Pack of PACKAGES and is identified by its digests, not by its version string:

- tarball integrity `sha512-FM6YNNpfZIAwJDtnWdExPogU0aYkAnKiPdODKiH9OzymoxZY0729H8AmTnEfYNDrNN0ylrgce/KEdQg9ZqWeVw==`, the lock's `integrity`
- content integrity `sha512-EpHtlpd3t4ngbiymbeaBjohKYKZ/gdunEWHiQg3nemYZTNhx9BusEJjKL9BsnnGVbekdZXHE+7TQz1kGbpbtxA==`, the `contentIntegrity` Pick reports

**Rebuilding and comparing.**
1. Extract `git archive 002888f78f58e2c7301bee58a43790a67cf98b86 packages/kaal-hosts` into an empty folder.
2. Run `kaal-packages pick` on `packages/kaal-hosts` there: it reports the content integrity above.
3. Run `kaal-packages pack` on that Pick's handoff with the tool tarball: it gives a tarball with the tarball integrity above. Two builds gave the same bytes.
4. The binding is the content, not the bytes of Pack. Every file of the vendored tarball has the integrity Pick lists for it, no other file is present, and the content integrity is the same (PACKAGES CHG37 TC93).

The tarball before this one was built from `2176ac7ac953b7e364ae67b907045e1d2357fae4`, before CHG28. A released tag is frozen, so an earlier bundle is replaced, never reused under a newer name.

## Version and release

The bundle declares `0.0.1-rc.2`, the version HOSTS declares on `main`. Bundling it does not release `0.0.1-rc.2` and does not select the rc.2 release candidate. The rc.2 source commit is the Owner's decision with HOSTS, and the HOSTS rc.2 publication hold is unchanged.

## What replaces it

When HOSTS is published, PACKAGES CHG36 replaces the `file:` spec with the published version, deletes the tarball and refreshes the lock.
