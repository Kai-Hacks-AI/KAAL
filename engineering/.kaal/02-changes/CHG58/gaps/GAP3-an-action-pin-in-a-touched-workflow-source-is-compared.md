---
id: GAP3
guid: 4dedface-2db1-489c-acc8-c7ab0260d5cf
---

# GAP3 - an action pin in a touched workflow source is compared with its latest release

**Current (main):** action pins in `engineering/13-source/github` are bumped by hand and nobody is told they are old.

**Target:** for each changed workflow or action source under `engineering/13-source/github/`, every `uses: <owner>/<repo>@<sha> # <version>` line is compared with the latest release of its repository (`gh api repos/<owner>/<repo>/releases/latest`): older (a lower major, or a lower release when the comment gives one) prints `hint: <file>: <owner>/<repo> <version> -> <latest>`; current prints nothing for it; a pin whose latest release cannot be read, or that has no version comment, prints `hint: <file>: <owner>/<repo> UNKNOWN (<why>)`; local `./` actions are skipped.

A declaration only: no status and no Test Case pointer.
