---
id: GAP3
guid: 4dedface-2db1-489c-acc8-c7ab0260d5cf
---

# GAP3 - an action pin in a touched workflow source is compared with its latest release

**Current (main):** action pins in `engineering/13-source/github` are bumped by hand and nobody is told they are old.

**Target:** for each changed workflow or action source under `engineering/13-source/github/`, every `uses: <owner>/<repo>@<sha> # <version>` line is checked in two steps. First the comment is proven to belong to the pin: the commit that the tag `<version>` resolves to (`gh api repos/<owner>/<repo>/commits/<version>`) is the pinned SHA; otherwise `hint: <file>: <owner>/<repo> UNKNOWN (the version comment does not match the pinned commit)` and nothing is compared. Then the version is compared as a version with the latest release (`gh api repos/<owner>/<repo>/releases/latest`): only a newer release prints `hint: <file>: <owner>/<repo> <version> -> <latest>`; the same release, or a pinned version newer than the latest release, prints nothing; a major-only comment is outdated only when a newer major exists. A tag, a latest release or a version comment that cannot be read is UNKNOWN with its reason; local `./` actions are skipped.

A declaration only: no status and no Test Case pointer.
