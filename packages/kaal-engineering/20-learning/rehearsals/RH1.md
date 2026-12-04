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

## Follow-up CHECK with PACKAGES

[PACKAGES CHECK #3800](https://github.com/Kai-Hacks-AI/KAAL/pull/3800) picked the TESTS source at `b815c975350a5b957f538bb4a3fbe02be42ca6d9`. Pack consumed the Pick handoff and verified all five selected paths and file contents.

- Selected content integrity: `sha512-ffRWbO/udomNdqViz+rYVXyBwNMrk0bavO9PKcWa4ZbPdF+feHJ+TbefZ22/hVpqTUvzkt9GLpVXesRftta0JQ==`
- Pack tarball integrity: `sha512-yN2jxkd6BvOqM1sfS6t9+2JSDGh7b8RM3AoagwylfQDo/sxeMGOBYegEFccsqAnMuXts6VlZnVW7pfLA4GA5ow==`

### Evaluations

- **Supported runtime, Node 24.22.3 and npm 11.19.1.** The installed PACKAGES candidate from [#3802](https://github.com/Kai-Hacks-AI/KAAL/pull/3802) reproduced the TESTS selection and tarball. That tarball installed offline into a fresh Engineering fixture. `init` deployed the skill, the fixture's `AGENTS.md` resolved to it, and running the skill command returned one pass and exit status 0.
- **Independent rebuild, Node 22.23.5 and npm 10.9.9.** The [#3802 evaluation](https://github.com/Kai-Hacks-AI/KAAL/pull/3802#issuecomment-7403519576) reproduced the seed PACKAGES artifact and both TESTS digests using that installed seed. Node 22 is below the declared engine. The run supplies independent digest evidence. The separate [#3800 replay](https://github.com/Kai-Hacks-AI/KAAL/pull/3800) also recorded that TESTS installed offline and behaved as recorded on Node 22.

### Observations to carry into ACT

| Observation | Outcome | Evidence |
| --- | --- | --- |
| Pick and Pack the TESTS collector candidate | PASS | Both digests reproduced. |
| Install offline and run one consumer test | PASS | Clean Engineering fixture, one pass. |
| Discover the deployed skill in the real Engineering checkout | UNKNOWN | Discovery was exercised through a fixture-supplied link. |
| Deliver and confirm the first npmjs release | UNKNOWN | This CHECK used offline tarballs. Release evidence must identify the artifact packed from the promoted commit on `main`. |
