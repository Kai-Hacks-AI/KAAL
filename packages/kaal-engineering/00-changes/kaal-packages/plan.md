# PLAN - KAAL PACKAGES

## Why

Enable KAAL capabilities to be distributed and consumed independently. Reuse the pack-once, clean-install pattern proven by [kaal-tests](https://github.com/Kai-Hacks-AI/KAAL/pull/3783).

## What

`@kaihacksai/kaal-packages@0.0.1-rc.0` is standalone, with no dependencies on other KAAL packages. One command packs one npm-ready capability into a tarball for npmjs, the first distribution channel. Release Management retains publication authority.

## Where

`packages/kaal-packages/` holds the npm package. For minimum BASS, agent instructions point to the skill, which points to the packing command. The source capability owns its contents and its own consumer test.

## Test Case

Install `kaal-packages` alone in a clean environment. Follow its skill to pack the `kaal-tests` source. Install that exact tarball alone in a second clean consumer, run `kaal-tests init`, and follow its skill to run one consumer test and see the result.
