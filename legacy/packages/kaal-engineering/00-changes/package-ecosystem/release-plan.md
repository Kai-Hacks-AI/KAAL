# PLAN - KAAL TESTS npm release

## Why

Make the first independent KAAL TESTS release available to npm consumers.

## What

Declare MIT in the package manifest and bundle its license. Prepare `@kaihacksai/kaal-tests@0.0.1-rc.0` for public distribution under `next` with Release Management authorization.

## Where

Keep the license in `packages/kaal-tests/`. Follow KHAI-CVI's first-release path: tag the promoted commit on `main` and publish the exact verified tarball.

## Test Case

Pack from the release tag and record the tarball digest. In a clean consumer install that tarball, run `init` and use the skill to run one test. After authorized publication, verify the registry digest, tags and fresh install.
