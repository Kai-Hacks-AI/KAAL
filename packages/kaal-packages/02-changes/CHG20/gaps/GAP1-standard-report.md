---
id: GAP1
guid: 1be71777-762a-43e9-a615-b3b6b94b3d17
targets: [5e1afb9c-4442-41bc-8b29-1a5d5d9dc99d]
---

# GAP1 - `verify` reports the content of dist rule by rule

**Current:** There is no `verify` command. Pick judges the manifest and what it selects. It states nothing about whether the package follows the KAAL package standard, and no check exists that can be pointed at SHARES, HOSTS, BOOTS or PACKAGES to see where each stands.

**Target:** `kaal-packages verify <package-dir> [--tool-tarball <file>] [--guides-report <file>]` Picks and Packs the directory in temporary folders and answers one SHARES result (`kaal-shares/result@1`, deterministic): the outcome is FAIL when any rule fails, else UNKNOWN when any is unknown, else PASS, and the exit code follows the SHARES mapping. Its `detail.dist` is a list of `{rule, status, detail}` for the content Pick prepares, with these rules: `skill-holds-scripts` (every `bin` lies inside `skills/<name>/scripts/`), `no-dist-shipped` (no `files` entry names `dist`), `kaal-declared` (the manifest `kaal` object is a plain object), `dependencies-ordinary` (no bundled dependency and no `file:`, `link:` or path specification), `no-file-or-os-handling` (no JavaScript file in the Skill imports `node:fs`, `node:path`, `node:os` or `node:child_process`, bare or prefixed, or reads the platform, unless the package is `@kaihacksai/kaal-hosts`; detect only, a static scan of import specifiers). `guides` carries the verdict of GUIDES on the Skill content actually packaged. The consumer hands `verify` the GUIDES result as an Observer report (`--guides-report <file>`, a SHARES result). That result must name each Skill it judged, with the content digest of that Skill (what GUIDES needs to supply). `verify` computes the digest of each Skill in `dist` (its `detail` lists `skills: [{name, digest}]`) and compares: the rule is PASS when every Skill of the package is named with a matching digest and every judgement is PASS, FAIL when a matching judgement is FAIL, and UNKNOWN when no report is given, the result is an ERROR execution, a digest differs (stale or unrelated evidence), or a Skill of the package is not named. PACKAGES never imports GUIDES and does not restate the LASER convention, which GUIDES owns. `evals-kept` is PASS when a Skill that has `evals/` still has it in the selection. Every other status is PASS or FAIL.

A declaration only: no status and no Case pointer.
