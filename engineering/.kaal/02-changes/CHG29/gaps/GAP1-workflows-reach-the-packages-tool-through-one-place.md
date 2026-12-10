---
id: GAP1
guid: 1b23296b-80aa-4061-92ad-a29f19f0b357
---

# GAP1 - three workflows name the PACKAGES tool by its file

**Current (main):** `kaal-hosts.yml`, `kaal-guides.yml` and (in the open DO) `kaal-publishing.yml` run `scripts/kaal-packages.mjs` and `npm pack` PACKAGES directly, so they break when PACKAGES moves its source.

**Target:** one Engineering script runs the PACKAGES verbs and makes the tool tarball by whichever layout the checkout has; no workflow names a PACKAGES file.

A declaration only: no status and no Case pointer.
