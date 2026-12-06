---
id: NFR1
guid: be5e22de-4adf-4841-abdd-38c834a70682
---

Judgement without decision authority, independent and portable. kaal-reviews exercises judgement and reports it; it does not decide, create eval definitions, observe a Case outcome itself, wire a PR check or the queue, decide which arms a PR or the queue uses, or change a ruleset. The consumer owns composition: the package has no implementation dependency on another functional KAAL capability. It may use only the foundational suppliers `@kaihacksai/kaal-hosts` and `@kaihacksai/kaal-shares`, and a third-party dependency only when justified. It has no OS-specific code and no direct Git or GitHub use. Its conclusions derive from KAAL content and the declared criteria. It runs on Node >=24 from erasable TypeScript source and ships compiled `.js` in `dist`.

**Verified by:** Review of the shipped content: every import is `node:*`, a relative file, `@kaihacksai/kaal-hosts` or `@kaihacksai/kaal-shares`; no `process.platform`, `win32`, `child_process`, `git` or GitHub call exists; no decision, verdict, pass or approve field exists. The Cases run on Node >=24.
