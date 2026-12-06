# PLAN - Build KAAL BOOTS from TypeScript source

## Intent

BOOTS keeps its source in the package layout and ships only the runnable JavaScript that PACKAGES builds from it, so the first release tarball is built the way every KAAL package is built.

## Current and target

The installer is hand-written JavaScript at `skills/kaal-boots/scripts/kaal.mjs` and is shipped as is, and TC1 is `.mjs`. The layout asks for TypeScript source in `13-source`, erasable syntax only, and a build declared in the manifest and executed by PACKAGES Pick ([REQ7](../../../kaal-packages/11-requirements/req7.md)).

Target: the installer's source is `13-source/kaal.ts` with a `tsconfig.json`, and `package.json` declares `kaalBuild` with language `typescript`, that project and an output directory. The emitted JavaScript is declared in `files`, and `bin.kaal` and the Skill's command point to it. The Skill and `AGENTS.md` still ship; the source, Cases and fixtures do not. TC1 becomes `.ts`. The behaviour does not change: `kaal install` deploys and registers a Skill exactly as REQ1 states, so TC1 stays the verifier.

## Test Case

TC1 still passes, now from the tarball PACKAGES Picks and Packs from a clean checkout: install it offline in a clean consumer on Node 24 and follow the discovery link from the instructions. The tarball holds no `13-source` and no TypeScript, and its installed entry point is the emitted JavaScript. A failing build gives no tarball to test.

## Scope

Move to TypeScript and the declared build, with `bin` and the Skill command updated to the emitted path. `kaal --help` and CASE ownership are separate PLANs. PACKAGES supplies the compiler; BOOTS does not depend on it.
