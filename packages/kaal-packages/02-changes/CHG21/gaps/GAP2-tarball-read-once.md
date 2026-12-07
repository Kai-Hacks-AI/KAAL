---
id: GAP2
guid: e066287c-7b2c-4590-b89e-1fd6fa025c96
targets: [f1df2337-9151-4eb1-bbbc-e3b6db438b65]
---

# GAP2 - The tarball is read a fixed number of times

**Current:** Pack starts one `tar` process for every selected file to check its bytes, so the time grows with the package and a Case that packs many times is slow.

**Target:** Pack starts `tar` a fixed small number of times (a listing and one extraction), however many files the package selects. The tarball paths, the sizes and the integrity of every selected file are still checked, and a tarball whose content differs from the selection is still refused.

A declaration only: no status and no Case pointer.
