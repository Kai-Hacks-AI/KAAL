# @kaihacksai/kaal-detects

The concept of a Defect and of hotfix work: a record (`BUG<n>`, guid, declared elements, side), a known-red list, and what a hotfix may and may not do. It reads and executes nothing else.

```sh
kaal-detects list engineering/.kaal/15-defects
```

Prints one `kaal-shares/result@1` line listing every Defect with its declared elements and known-red Case guids. Exit 0 when every Defect is read, 2 UNKNOWN when any record or list is missing or unreadable, 3 ERROR when the folder cannot be read. `kaal-detects help` explains the hotfix concept. An Agent Skill ships at `skills/kaal-detects/SKILL.md`.
