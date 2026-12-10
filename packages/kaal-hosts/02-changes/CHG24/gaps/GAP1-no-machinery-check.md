---
id: GAP1
guid: b369b65e-6af7-4ad4-8f6e-1707757b78db
targets: [9d303fb8-523f-4b01-adb4-065485f1439d]
---

# GAP1 - HOSTS ships no standard Test that finds machinery used outside HOSTS

**Current:** HOSTS offers no way to ask whether a folder reaches the operating system, Git, GitHub, npm or tar other than through HOSTS.

**Target:** `findMachinery(subject)` and `kaal-hosts verify standard <subject-folder>...` read the source of each subject folder and report every direct use of machinery with file, line and kind (`os`, `git`, `github`, `npm`, `tar`). No finding is PASS, any finding is FAIL, an unreadable folder or one with no source to scan is UNKNOWN.

A declaration only: no status and no Case pointer.
