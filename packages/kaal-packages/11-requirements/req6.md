---
id: REQ6
guid: ecaa91bb-72e2-4fc9-a7b5-b99a1e845da2
---

# REQ6 - A Pick receipt in the prior format is refused

Pack refuses a Pick receipt that has no `layout` (the prior format, with a sibling `content/` directory) and names the reason. PACKAGES is private and Pick has issued `dist` receipts, so no receipt in the prior format is in use. Every receipt Pick issues now packs as before.
