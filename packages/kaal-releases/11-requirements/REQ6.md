---
id: REQ6
guid: a32407ec-1a52-432a-baa1-2229d7d5daa5
---

The package builds in a clean checkout with nothing installed beforehand: `npm ci --ignore-scripts && npm run build` exits 0 and produces the built command `dist/skills/kaal-releases/scripts/kaal-releases.js` and the built Skill `dist/skills/kaal-releases/SKILL.md`. The package declares the toolchain it builds with (`typescript` and `@types/node`) as exact devDependencies in `package.json` and its lockfile, so the build does not depend on what a developer has installed globally.

The requirement states that the build works from the package alone. It does not say which toolchain version packages share.

**Verified by:** TC12.
