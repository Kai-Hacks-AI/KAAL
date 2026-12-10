# KAAL HOSTS

Guides work on this package. HOSTS owns what differs between operating systems, Git, GitHub and npmjs. It is a library with exactly one command, `kaal-hosts verify self`, and no dependency on another KAAL package; other packages call it and hold no operating-system handling of their own.

- Source is TypeScript in `13-source`, built to `dist` by PACKAGES. `dist` is never edited or committed.
- Requirements are in `11-requirements`, each Case beside what it verifies. Changes are in `02-changes`.
- `kaal-hosts verify self` verifies operating-system compatibility and the GitHub logic against a local fake, from the Cases the package ships. It does not verify a real GitHub or the repository, and a pass is never evidence of either.
- UNKNOWN stays UNKNOWN: never turn an unobserved fact into PASS.
- The package ships its TypeScript declarations (`dist/13-source/index.d.ts`), and the README states every public declaration. The declarations are emitted by the build and never edited by hand.
