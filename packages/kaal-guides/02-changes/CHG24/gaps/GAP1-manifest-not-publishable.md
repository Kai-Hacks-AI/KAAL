---
id: GAP1
guid: bf352368-a381-40e4-b284-9b00f89a64a8
targets: [3dc914e3-47bf-41bd-a5b1-cb07175c44e1]
---

# GAP1 - The manifest is not publishable

`package.json` carries `"private": true` and no publication metadata (`publishConfig`, `repository`, `homepage`, `bugs`). The packages already on npmjs carry them. GUIDES cannot be published as it stands, and Pick reports it as `visibility: private`.
