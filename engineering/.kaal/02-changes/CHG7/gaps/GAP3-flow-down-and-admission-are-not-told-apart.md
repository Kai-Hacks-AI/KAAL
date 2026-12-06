---
id: GAP3
guid: f45c203d-2573-4768-8092-2622e7ea3b93
---

# GAP3 - Main flowing down into hotfixing and a hotfix being admitted are not told apart

**Current (main):** Nothing says that `hotfixing` has two kinds of entry. A future entry guard that knows only "a hotfix names a Defect" would reject the legitimate synchronization of main into `hotfixing`.

**Target:** Two entry kinds are declared as policy data, each with the content test that tells it from the other: a hotfix admission (bound to a Defect, DETECTS' concept) and a flow-down of main (no Defect; every element that differs from `hotfixing` equals main's version).

A declaration only: no status and no Case pointer.
