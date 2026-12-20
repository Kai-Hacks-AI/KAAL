---
id: BLK1
guid: de1e721c-3da1-4ae5-b53b-77c1062450c3
need: HOSTS runs Node's test runner with a reporter module given by path, and supplies file bytes, one-level directory entries, path composition and text writing, the same on every host, at a version that resolves from npmjs
role: HOSTS
---

# BLK1 - HOSTS supplies the remaining operating-system functions, published

What GUIDES needs that HOSTS' public library does not offer today (checked on main, `13-source/index.ts`):

1. Run Node's test runner on given test files with a reporter that is a module given by path (#5272), or a built-in reporter name, capturing standard output and standard error.
2. The bytes of a file (the definition digest and the binary check in `eval-rules.ts`).
3. The entries of one directory with their kind, one level, without following links.
4. Path composition: a path joined from a base and parts, the parent of a path, and the absolute form of a path a user gave.
5. Writing a text file (the shipped self Test Case builds its fixtures).

Already offered and used as they are: `runArgv`, `runNode`, `readText`, `pathKind`, `inspectPath`, `realPath`, `relativePath`, `fileName`, `listFiles`, `placeTree`, `ensureDirectory`, `makeTempDir`, `removeTree`, `packageResource`.

GUIDES neither writes these in HOSTS' folders nor works around them locally. The block Case (written in the DO, as CHG27 BLK1 and CHG15 BLK1) reads supplied facts and launches nothing: it is GREEN only when the HOSTS Cases of the supplying Change are GREEN in a complete Observer report bound to a commit on main (`KAAL_OBSERVER_REPORT`, `KAAL_OBSERVED_COMMIT`), and the HOSTS version that holds them is in the registry packument of `@kaihacksai/kaal-hosts` and resolves from `registry.npmjs.org` (`KAAL_REGISTRY_PACKUMENT`, `KAAL_REGISTRY_RESOLUTION`). Missing evidence is UNKNOWN.
