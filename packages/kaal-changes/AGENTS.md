# KAAL CHANGES

Guides work on this package. Read [the CHANGES Skill](13-source/skills/kaal-changes/SKILL.md) to place a Change in a package.

- Source is TypeScript in `13-source`: the Skill (`13-source/skills/kaal-changes`) holds its script, its library, its self-check Case and its reference. PACKAGES builds it into the tarball; `dist` is never edited or committed.
- The command is `kaal-changes` (`help`, `check`, `list`, `verify self`), in the Skill's `scripts/`. It speaks the SHARES contract, bundled from the verified local tarball until npmjs. It reports facts and never a verdict.
- The Cases that judge a package (K1 to K7) sit beside their targets; the one self-check Case ships in the Skill.
