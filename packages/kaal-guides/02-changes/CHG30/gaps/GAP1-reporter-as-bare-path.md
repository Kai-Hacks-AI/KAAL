---
id: GAP1
guid: 254417ef-abb1-4654-b9e3-7b39834bae21
targets: [5d83e002-9cbb-4271-a243-164123cd73ee]
---

# GAP1 - The rule suite's reporter is handed to Node as a bare path

`checkRules` runs `node --test --test-reporter=<absolute path>`. `--test-reporter` takes a module specifier; on Windows `C:\…` is read as a URL with scheme `c:`, the reporter never loads, and every `verify skill` is ERROR (#5272). GUIDES decides here how a module is named to Node on each host, which is HOSTS' decision to make.
