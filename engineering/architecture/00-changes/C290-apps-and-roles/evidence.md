# Evidence (PLAN)

- On this head T2090 to T2098 and T2110 are RED: `controls/A230 does not exist` / `diagram does not exist`.
- Against a scratch copy of the DO layout (`packages/kaal-controls/03-architecture/A230-aid-apps/` holding A230.md with its relations block, `apps-and-roles.svg` and `apps-and-roles.mjs`), all ten pass; a duplicated act in the record makes T2094 fail (checked): the Cases can go green with exactly these drafts as the DO's files.
- Regenerate: `node apps-and-roles.mjs <khai-cvi package dir> > apps-and-roles.svg` (khai-cvi 0.1.0 read from npm).
