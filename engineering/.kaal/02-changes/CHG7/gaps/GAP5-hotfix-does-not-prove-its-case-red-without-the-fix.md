---
id: GAP5
guid: 31a17e02-fcd4-49ba-8613-ef16f465f79c
---

# GAP5 - A hotfix does not prove that its Case is RED without the fix

**Current (main):** The isolated verification judges only that the Defect's Case is GREEN on the head. A Defect, its Case and its fix travel in one development pull request into `hotfixing`; nothing yet shows that the Case would have been RED without the fix, so a Case that never failed would pass as a hotfix.

**Target:** The Defect's Case is RED on the fix-less state (the head with every element outside the Defect record restored to the base) and GREEN on the head. The fix-less state is built from content only, and a Case that is not RED there, or a report that is missing or incomplete, is never a pass.

A declaration only: no status and no Case pointer.
