---
id: REQ2
guid: 28ea262f-01bd-4ca7-9c1c-fc7f9085aad9
serves: [hosts/I2]
---

# REQ2 - A GitHub App is declared once and checked

HOSTS knows a GitHub App only from one declaration: its name, purpose, GitHub App id (empty until the Owner records it after creating the App), its abilities and an optional logo. The library function `checkGitHubApp({ app, declarations })` returns a result that passes with the diagnostic `verified`, or fails with the diagnostic `failed` and one `declaration-problem` diagnostic for each thing that is wrong. It fails an unknown app, an ability outside the closed vocabulary HOSTS defines, an App id shared with another declared App, and a logo that is not a square PNG of at least 200 by 200 pixels. A declaration uses no GitHub permission words, and no ability can write contents, workflows, administration or secrets other than the named abilities.

HOSTS creates no App, reads no key and calls no GitHub endpoint to check a declaration.
