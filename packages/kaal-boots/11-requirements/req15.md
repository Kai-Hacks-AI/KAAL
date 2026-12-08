---
id: REQ15
guid: fdfc7e2e-87f3-4540-8df2-79d492b58861
---

# REQ15 - Refusals, misuse and execution problems keep their classes

A symbolic link in the consumer's deployment or instructions path is a refusal on a finding: FAIL, exit 1, diagnostic `REFUSED`, and nothing is written. A workspace-relative path that is not one (an empty, `.` or `..` part, a `node_modules` or `.git` part) is misuse: ERROR, exit 3, diagnostic `USAGE`. A Skill that holds an entry that is neither a file nor a directory cannot be deployed: ERROR, exit 3, and nothing is deployed. The classes are SHARES' (REQ9); this requirement says which situations fall into them.
