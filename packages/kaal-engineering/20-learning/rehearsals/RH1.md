# engineering/RH1 - KAAL TESTS clean-consumer trial

## Question

Can an Engineering agent use the packaged KAAL TESTS RC to run one consumer-provided test from its deployed skill?

## Design

Pack the MIT candidate from [the DO revision](https://github.com/Kai-Hacks-AI/KAAL/commit/c6c5b86ee7ab815e9f894a1263004ca89f784b00) using Node 24.22.3 and npm 11.19.1. Install it offline in a fresh Engineering fixture. Its `AGENTS.md` points to the skill deployed by `init`.

## Evidence

- Candidate: `@kaihacksai/kaal-tests@0.0.1-rc.0`
- Tarball SHA-256: `422cb1ae38b58e42f75a028e65a84bc70733cee8ad314f6a2380c738c6cd6110`
- Verification record: [KAAL TESTS DO #3787](https://github.com/Kai-Hacks-AI/KAAL/pull/3787)

## Result

The offline install succeeded, `init` deployed the skill, and the skill command ran the supplied test. The runner reported one passed test and exited with status 0. The installed manifest declared MIT and the tarball contained the license.

## Limits

This was one local run with the discovery link supplied by the fixture. The real Engineering checkout and npmjs install were outside this trial. The recorded digest identifies the collector candidate.
