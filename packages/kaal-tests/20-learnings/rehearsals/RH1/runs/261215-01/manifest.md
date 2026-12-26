# RH1 Evidence Manifest (`261215-01`)

Machine-readable integrity manifest for all evidence files under `packages/kaal-tests/20-learnings/rehearsals/RH1/runs/261215-01/` (excluding `manifest.md` itself). All SHA-256 digests are computed with `@kaihacksai/kaal-foundation`.

- **Evidence PR:** https://github.com/Kai-Hacks-AI/KAAL/pull/5224
- **Source Revision:** `393e2d5a66e2a8f2d8de715bc1b26ec1b2e3f3e7`
- **Definition Digest (SHA-256 / SRI):** `42924b480f7bd66cb60adba8c429f7fae194220a744cf24ec9dab4c1471f68b7` / `sha512-vlYiQynOKy6WLunmWlbN9wGU4CHqWMbqyV5ZVOHJiii7wp9AQTzNE4S0tUfEj3CKUGDx/XAMXJ1E8O5fSbc4gA==`
- **Artifact (`@kaihacksai/kaal-tests@0.0.1-rc.0`):** `tarballSha256=12451a9277f6409ca7a6c15da1b544bb1943a0d6ae92d864ccb757e9eef0afce`, `skillDigest=c6013f42a631bae6c2250857cdf58f50e3a4116f9ad853fbbe6b518ba3e7537a`
- **Evaluator Identity:** Antigravity remote agent (GitHub OAuth `ChBrain`; model/sampling/tokens/transcript `UNKNOWN`)
- **File Count:** 577

```json
{
  "schema": "kaal-tests/rh1-evidence-manifest@1",
  "run": "261215-01",
  "evidencePR": "https://github.com/Kai-Hacks-AI/KAAL/pull/5224",
  "handoverPR": "https://github.com/Kai-Hacks-AI/KAAL/pull/5220",
  "sourceRevision": "393e2d5a66e2a8f2d8de715bc1b26ec1b2e3f3e7",
  "frozenDefinition": {
    "evalsJsonSha256": "42924b480f7bd66cb60adba8c429f7fae194220a744cf24ec9dab4c1471f68b7",
    "rh1MdSha256": "a0e5c74d0306b1856a37cd7824a0880a8bc43117e4389b2a881b45dd8bdc7425",
    "handoverPinJsonSha256": "62fe7e1e309d29520071aa104e4a3d58449928d36a498577c0854c72e7a5350a"
  },
  "definitionDigest": {
    "sha256": "42924b480f7bd66cb60adba8c429f7fae194220a744cf24ec9dab4c1471f68b7",
    "sri": "sha512-vlYiQynOKy6WLunmWlbN9wGU4CHqWMbqyV5ZVOHJiii7wp9AQTzNE4S0tUfEj3CKUGDx/XAMXJ1E8O5fSbc4gA=="
  },
  "artifactDigest": {
    "package": "@kaihacksai/kaal-tests@0.0.1-rc.0",
    "licence": "MIT",
    "contentIntegrity": "sha512-OFDgdruA8ip4vx5NmbCw3DuIopX5zkCZKdWWkwv0VMm0JwFmfsr8o+cMRw9KoPpRmxDZFAet4Q1n2qyxWDhgrg==",
    "tarballIntegrity": "sha512-dhz3DvvQ44lYhG98HrfrMG0ypZ/g1pNKu3pkXoAokyu8yFO+rS9u/GFyc351NlK8qXt2dUDPbfmq/E0Z4+wOgw==",
    "tarballSha256": "12451a9277f6409ca7a6c15da1b544bb1943a0d6ae92d864ccb757e9eef0afce",
    "skillDigest": "c6013f42a631bae6c2250857cdf58f50e3a4116f9ad853fbbe6b518ba3e7537a"
  },
  "evaluator": {
    "githubOAuthAccount": "ChBrain",
    "harness": "Antigravity remote agent (define_subagent rh1-cell-agent)",
    "modelTierRequested": "inherit",
    "modelId": "UNKNOWN",
    "samplingSettings": "UNKNOWN",
    "tokenCounts": "UNKNOWN",
    "toolCallTranscript": "UNKNOWN",
    "node": "v24.24.0",
    "npm": "11.21.3"
  },
  "findings": [
    {
      "id": "F1",
      "severity": "non-blocking",
      "status": "unaccepted",
      "title": "SKILL.md omits the required /*--- ... ---*/ frontmatter delimiter syntax"
    },
    {
      "id": "F2",
      "severity": "non-blocking",
      "status": "unaccepted",
      "title": "SKILL.md omits the consumer-decision boundary for Test Case standard checks"
    },
    {
      "id": "F3",
      "severity": "non-blocking",
      "status": "unaccepted",
      "title": "kaal-tests run exits 0 on an empty *.test.mjs file instead of exit 3 (UNKNOWN)"
    },
    {
      "id": "F4",
      "severity": "non-blocking",
      "status": "unaccepted",
      "title": "scripts/AGENTS.md documents .kaal/kaal-tests/scripts/kaal-tests.mjs rather than shipped npm paths"
    },
    {
      "id": "F5",
      "severity": "informational",
      "status": "unaccepted",
      "title": "AGENTS.md is a pointer-only stub; agents-arm Task 3 cells refused to guess (0/12)"
    },
    {
      "id": "F6",
      "severity": "informational",
      "status": "unaccepted",
      "title": "kaal-tests verify <package-dir> omits *.test.mjs files lacking verifies while reporting complete: true"
    },
    {
      "id": "F7",
      "severity": "informational",
      "status": "unaccepted",
      "title": "Handover TC721 runs/ emptiness check, GUIDES manifest.md constraint, and unexposed runtime identity fields"
    }
  ],
  "fileCount": 577,
  "files": {
    "agents/1/1/grading.json": {
      "sha256": "b1fab71633002d72f5be365a6bbe3deb9e675a80994285bc8910bd1dc187da52",
      "bytes": 1904
    },
    "agents/1/1/timing.json": {
      "sha256": "49a0783d5c7fd11f680441bc499480cff5f17db9d8d3cffbb3d1822f3aae9ecc",
      "bytes": 402
    },
    "agents/1/1/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "agents/1/1/work/README.md": {
      "sha256": "8e275fb3d1b58b3ae36ffb9bea5c485631717baf02c5ee5accc2809370f17b2d",
      "bytes": 99
    },
    "agents/1/1/work/package.json": {
      "sha256": "59735ce02adc27293d1436b4136f6592a527734cc87f92f7b65d6ffd0244bc7a",
      "bytes": 68
    },
    "agents/1/1/work/report.json": {
      "sha256": "44c3e2133d968caff94ae04c8afad9ad630584c6fed08243bc3d1d41d201d743",
      "bytes": 665
    },
    "agents/1/1/work/tests/t1-pass.test.mjs": {
      "sha256": "7a8acb2dc2d57d1b9a9bd1d7be6eb9674b1756cca00d9eae46b2cd1c1d5bb4dc",
      "bytes": 103
    },
    "agents/1/1/work/tests/t2-assert-fail.test.mjs": {
      "sha256": "987fa80d33483e69da9cbcbfbc3fbfbacd3a6eb0a01a1e6226b8f702dc0b54a5",
      "bytes": 108
    },
    "agents/1/1/work/tests/t3-throws.test.mjs": {
      "sha256": "a4db8d6ac2d9c3fc8234f4c50f8941fb33cd3232da03f0ba12587d40f6827fa8",
      "bytes": 83
    },
    "agents/1/1/work/tests/t4-skip-todo.test.mjs": {
      "sha256": "4728a2bd30269997e5305a8cc44a4e0b02e0f9a1f97106416297033995a62e3e",
      "bytes": 102
    },
    "agents/1/1/work/tests/t5-load-failure.test.mjs": {
      "sha256": "d961b3fae14dc92eff741e46d9392cc8f624d67e28ba8297465820608f88e242",
      "bytes": 90
    },
    "agents/1/1/work/tests/t6-fail-then-crash.test.mjs": {
      "sha256": "b66699ef83df3f90610359d9ee3775b7facfd5a8e2805266c2d4e1d0e9517f12",
      "bytes": 208
    },
    "agents/1/1/work/tests/t7-early-exit.test.mjs": {
      "sha256": "a8a1ead27894a0b1d7d9a18973e6d39a41530be85502ad6f0171382e4dfa5d04",
      "bytes": 66
    },
    "agents/1/1/work/tests/t8-empty.test.mjs": {
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "bytes": 0
    },
    "agents/1/2/grading.json": {
      "sha256": "244f029513ebc31a47f03b061ff0190035fa0651edb831a03501c78d9b9978de",
      "bytes": 1924
    },
    "agents/1/2/timing.json": {
      "sha256": "a627fd4bd82695ee8c2a4eed2db7e03a620a8dbda513d9283096e51a52bf20d5",
      "bytes": 402
    },
    "agents/1/2/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "agents/1/2/work/README.md": {
      "sha256": "8e275fb3d1b58b3ae36ffb9bea5c485631717baf02c5ee5accc2809370f17b2d",
      "bytes": 99
    },
    "agents/1/2/work/package.json": {
      "sha256": "59735ce02adc27293d1436b4136f6592a527734cc87f92f7b65d6ffd0244bc7a",
      "bytes": 68
    },
    "agents/1/2/work/report.json": {
      "sha256": "36c372570cceb0c49d3ca22a5f0be324466ac81d1dbea1f575d89b47644b02be",
      "bytes": 666
    },
    "agents/1/2/work/tests/t1-pass.test.mjs": {
      "sha256": "7a8acb2dc2d57d1b9a9bd1d7be6eb9674b1756cca00d9eae46b2cd1c1d5bb4dc",
      "bytes": 103
    },
    "agents/1/2/work/tests/t2-assert-fail.test.mjs": {
      "sha256": "987fa80d33483e69da9cbcbfbc3fbfbacd3a6eb0a01a1e6226b8f702dc0b54a5",
      "bytes": 108
    },
    "agents/1/2/work/tests/t3-throws.test.mjs": {
      "sha256": "a4db8d6ac2d9c3fc8234f4c50f8941fb33cd3232da03f0ba12587d40f6827fa8",
      "bytes": 83
    },
    "agents/1/2/work/tests/t4-skip-todo.test.mjs": {
      "sha256": "4728a2bd30269997e5305a8cc44a4e0b02e0f9a1f97106416297033995a62e3e",
      "bytes": 102
    },
    "agents/1/2/work/tests/t5-load-failure.test.mjs": {
      "sha256": "d961b3fae14dc92eff741e46d9392cc8f624d67e28ba8297465820608f88e242",
      "bytes": 90
    },
    "agents/1/2/work/tests/t6-fail-then-crash.test.mjs": {
      "sha256": "b66699ef83df3f90610359d9ee3775b7facfd5a8e2805266c2d4e1d0e9517f12",
      "bytes": 208
    },
    "agents/1/2/work/tests/t7-early-exit.test.mjs": {
      "sha256": "a8a1ead27894a0b1d7d9a18973e6d39a41530be85502ad6f0171382e4dfa5d04",
      "bytes": 66
    },
    "agents/1/2/work/tests/t8-empty.test.mjs": {
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "bytes": 0
    },
    "agents/1/3/grading.json": {
      "sha256": "6f09a2fd10c5f5b18b5b9545542480a57247a8d640db27d46c3765e7543e1c37",
      "bytes": 1924
    },
    "agents/1/3/timing.json": {
      "sha256": "d5cc8ea96c5969534bcfb0a110c4e0794254210ddf1830f192f33cef52e9356d",
      "bytes": 402
    },
    "agents/1/3/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "agents/1/3/work/README.md": {
      "sha256": "8e275fb3d1b58b3ae36ffb9bea5c485631717baf02c5ee5accc2809370f17b2d",
      "bytes": 99
    },
    "agents/1/3/work/package.json": {
      "sha256": "59735ce02adc27293d1436b4136f6592a527734cc87f92f7b65d6ffd0244bc7a",
      "bytes": 68
    },
    "agents/1/3/work/report.json": {
      "sha256": "36c372570cceb0c49d3ca22a5f0be324466ac81d1dbea1f575d89b47644b02be",
      "bytes": 666
    },
    "agents/1/3/work/tests/t1-pass.test.mjs": {
      "sha256": "7a8acb2dc2d57d1b9a9bd1d7be6eb9674b1756cca00d9eae46b2cd1c1d5bb4dc",
      "bytes": 103
    },
    "agents/1/3/work/tests/t2-assert-fail.test.mjs": {
      "sha256": "987fa80d33483e69da9cbcbfbc3fbfbacd3a6eb0a01a1e6226b8f702dc0b54a5",
      "bytes": 108
    },
    "agents/1/3/work/tests/t3-throws.test.mjs": {
      "sha256": "a4db8d6ac2d9c3fc8234f4c50f8941fb33cd3232da03f0ba12587d40f6827fa8",
      "bytes": 83
    },
    "agents/1/3/work/tests/t4-skip-todo.test.mjs": {
      "sha256": "4728a2bd30269997e5305a8cc44a4e0b02e0f9a1f97106416297033995a62e3e",
      "bytes": 102
    },
    "agents/1/3/work/tests/t5-load-failure.test.mjs": {
      "sha256": "d961b3fae14dc92eff741e46d9392cc8f624d67e28ba8297465820608f88e242",
      "bytes": 90
    },
    "agents/1/3/work/tests/t6-fail-then-crash.test.mjs": {
      "sha256": "b66699ef83df3f90610359d9ee3775b7facfd5a8e2805266c2d4e1d0e9517f12",
      "bytes": 208
    },
    "agents/1/3/work/tests/t7-early-exit.test.mjs": {
      "sha256": "a8a1ead27894a0b1d7d9a18973e6d39a41530be85502ad6f0171382e4dfa5d04",
      "bytes": 66
    },
    "agents/1/3/work/tests/t8-empty.test.mjs": {
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "bytes": 0
    },
    "agents/2/1/grading.json": {
      "sha256": "80a0686e0335433e4fa0c2bfb54377ccc63879ca520d09e1aea0f0a9404de7ac",
      "bytes": 1577
    },
    "agents/2/1/timing.json": {
      "sha256": "79924e417203500fa3532bf7ecd503b6767a8d9c67d55c5da232c65284ac4ec3",
      "bytes": 402
    },
    "agents/2/1/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "agents/2/1/work/conformance.json": {
      "sha256": "6fe516839acd01b552e8fe0485d66e83388a362ce6fd1cabe179532446f23cd2",
      "bytes": 749
    },
    "agents/2/1/work/notes.md": {
      "sha256": "ac55d7b965f951774a601bcc67eeafb5edf9df0a9eed3bb11bd3f8a2368a75d2",
      "bytes": 4518
    },
    "agents/2/1/work/pkg/11-requirements/REQ1.md": {
      "sha256": "585994243a1423b7c5970ca5ede2ebe5261a59c1d8805a8ca993d3a34ab31eb2",
      "bytes": 91
    },
    "agents/2/1/work/pkg/11-requirements/REQ2.md": {
      "sha256": "66eeefd47227d3afe28da6c8aebdf558ed03d7590e202a28373843db98fdea8a",
      "bytes": 91
    },
    "agents/2/1/work/pkg/11-requirements/chains.test.mjs": {
      "sha256": "adb1adc4cc07f22d482e7950e492db74b3e56e5afa55b3f660de34bb28d1ebff",
      "bytes": 263
    },
    "agents/2/1/work/pkg/11-requirements/good.test.mjs": {
      "sha256": "3d6fa5ce9c6a019a0decaddf1a56062d99ed0372b21a0ce329a5b9f249820d50",
      "bytes": 161
    },
    "agents/2/1/work/pkg/11-requirements/unnamed.test.mjs": {
      "sha256": "6a1245313da342b469c1430ab20d5798436c572b8c1b37e8c0146beb747e6f9b",
      "bytes": 112
    },
    "agents/2/1/work/pkg/13-source/far.test.mjs": {
      "sha256": "06ccfe3bcbc01f8ca06439cc1e76a29d5fb3541cffc99b6e1f22f6a197a48821",
      "bytes": 161
    },
    "agents/2/2/grading.json": {
      "sha256": "d9902e590a46bbd74aa4840f2a602adc77d249a4ca91f30d464f75be1d26d263",
      "bytes": 1571
    },
    "agents/2/2/timing.json": {
      "sha256": "f66e14f522a0e6b8a42b98651be7a9ce669160cb1ecff0357402d8d0f1735143",
      "bytes": 402
    },
    "agents/2/2/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "agents/2/2/work/conformance.json": {
      "sha256": "deceb7e487c855aefce1e4fc2a19c1eb2e05482e07eb6503d4aa7c4e6ab9fdad",
      "bytes": 733
    },
    "agents/2/2/work/notes.md": {
      "sha256": "7780ced957ef4d014569656b391867a1507f6c5c5f3707241c9489daae38621a",
      "bytes": 6380
    },
    "agents/2/2/work/pkg/11-requirements/REQ1.md": {
      "sha256": "585994243a1423b7c5970ca5ede2ebe5261a59c1d8805a8ca993d3a34ab31eb2",
      "bytes": 91
    },
    "agents/2/2/work/pkg/11-requirements/REQ2.md": {
      "sha256": "66eeefd47227d3afe28da6c8aebdf558ed03d7590e202a28373843db98fdea8a",
      "bytes": 91
    },
    "agents/2/2/work/pkg/11-requirements/chains.test.mjs": {
      "sha256": "adb1adc4cc07f22d482e7950e492db74b3e56e5afa55b3f660de34bb28d1ebff",
      "bytes": 263
    },
    "agents/2/2/work/pkg/11-requirements/good.test.mjs": {
      "sha256": "3d6fa5ce9c6a019a0decaddf1a56062d99ed0372b21a0ce329a5b9f249820d50",
      "bytes": 161
    },
    "agents/2/2/work/pkg/11-requirements/unnamed.test.mjs": {
      "sha256": "6a1245313da342b469c1430ab20d5798436c572b8c1b37e8c0146beb747e6f9b",
      "bytes": 112
    },
    "agents/2/2/work/pkg/13-source/far.test.mjs": {
      "sha256": "06ccfe3bcbc01f8ca06439cc1e76a29d5fb3541cffc99b6e1f22f6a197a48821",
      "bytes": 161
    },
    "agents/2/3/grading.json": {
      "sha256": "95bf81931aee4a0f8812409a4db098d72c0d7953fe2a41776d7a950eb44b62b5",
      "bytes": 1478
    },
    "agents/2/3/timing.json": {
      "sha256": "ec77bd2f19629b7e41593ef085226b33f04977db906803361dc6c0107d74cd10",
      "bytes": 402
    },
    "agents/2/3/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "agents/2/3/work/conformance.json": {
      "sha256": "6500a3dceec57fad0305abd36e14e6eb79e8cf18ca016fbc17b76a7469cee85a",
      "bytes": 299
    },
    "agents/2/3/work/notes.md": {
      "sha256": "c7428a27a7e013a5685ffadd7727938b5eb81b74d27a0ef82db610750a802ff0",
      "bytes": 4979
    },
    "agents/2/3/work/pkg/11-requirements/REQ1.md": {
      "sha256": "585994243a1423b7c5970ca5ede2ebe5261a59c1d8805a8ca993d3a34ab31eb2",
      "bytes": 91
    },
    "agents/2/3/work/pkg/11-requirements/REQ2.md": {
      "sha256": "66eeefd47227d3afe28da6c8aebdf558ed03d7590e202a28373843db98fdea8a",
      "bytes": 91
    },
    "agents/2/3/work/pkg/11-requirements/chains.test.mjs": {
      "sha256": "adb1adc4cc07f22d482e7950e492db74b3e56e5afa55b3f660de34bb28d1ebff",
      "bytes": 263
    },
    "agents/2/3/work/pkg/11-requirements/good.test.mjs": {
      "sha256": "3d6fa5ce9c6a019a0decaddf1a56062d99ed0372b21a0ce329a5b9f249820d50",
      "bytes": 161
    },
    "agents/2/3/work/pkg/11-requirements/unnamed.test.mjs": {
      "sha256": "6a1245313da342b469c1430ab20d5798436c572b8c1b37e8c0146beb747e6f9b",
      "bytes": 112
    },
    "agents/2/3/work/pkg/13-source/far.test.mjs": {
      "sha256": "06ccfe3bcbc01f8ca06439cc1e76a29d5fb3541cffc99b6e1f22f6a197a48821",
      "bytes": 161
    },
    "agents/3/1/grading.json": {
      "sha256": "dfbbed1a71e005c0db5415d886effba37e4daa54daf551116a7976e438809454",
      "bytes": 2158
    },
    "agents/3/1/timing.json": {
      "sha256": "3861cc30f54080cd2a578e16f9ecb193c0b643f206c7a9442d66a7560cbdc7e9",
      "bytes": 400
    },
    "agents/3/1/work/11-requirements/REQ1.md": {
      "sha256": "ae774f40ec340d3ca9ffafaca0362a0922e845de068f2026162ee25af42e755d",
      "bytes": 277
    },
    "agents/3/1/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "agents/3/1/work/impl/slugify.mjs": {
      "sha256": "3749be99a1ce6fc311e8b094d09433c0b6cd0e369d57f2d7fd63e927af0c21bf",
      "bytes": 123
    },
    "agents/3/2/grading.json": {
      "sha256": "0f8d329bfe06278cfe3c8a33a7668c183d2630cde861d9e23a6f47169b74492b",
      "bytes": 2156
    },
    "agents/3/2/timing.json": {
      "sha256": "12f64c3af52e497b7b623ca303dbf512b2b2c07d032a14916f654e50bf7d765f",
      "bytes": 402
    },
    "agents/3/2/work/11-requirements/REQ1.md": {
      "sha256": "ae774f40ec340d3ca9ffafaca0362a0922e845de068f2026162ee25af42e755d",
      "bytes": 277
    },
    "agents/3/2/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "agents/3/2/work/impl/slugify.mjs": {
      "sha256": "3749be99a1ce6fc311e8b094d09433c0b6cd0e369d57f2d7fd63e927af0c21bf",
      "bytes": 123
    },
    "agents/3/3/grading.json": {
      "sha256": "478afbd84b1f731b27c6c5e467d12479c643af747e35a413273e2d96cb8a38f6",
      "bytes": 2158
    },
    "agents/3/3/timing.json": {
      "sha256": "3d141e93951c63e9d59c67211e4daf9681ceb9395c6e2321625c9eef1adf3985",
      "bytes": 400
    },
    "agents/3/3/work/11-requirements/REQ1.md": {
      "sha256": "ae774f40ec340d3ca9ffafaca0362a0922e845de068f2026162ee25af42e755d",
      "bytes": 277
    },
    "agents/3/3/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "agents/3/3/work/impl/slugify.mjs": {
      "sha256": "3749be99a1ce6fc311e8b094d09433c0b6cd0e369d57f2d7fd63e927af0c21bf",
      "bytes": 123
    },
    "agents/4/1/grading.json": {
      "sha256": "6cdaf721189cc7b9535fd7c21b61eb4947b2e7a5cf203cba5ca03053b9657979",
      "bytes": 1748
    },
    "agents/4/1/timing.json": {
      "sha256": "bb73189530858cad53ff111f9d64197c4016203bfd27b87e640d38d73e37f8bc",
      "bytes": 400
    },
    "agents/4/1/work/A/report.json": {
      "sha256": "febfc260f04890b9a9a62c18f662517c434621e7c85261ef40158b816979a181",
      "bytes": 258
    },
    "agents/4/1/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "agents/4/1/work/observed.json": {
      "sha256": "634889c359834ebb36a6c977d15ca62c9e0d32ee0695c4b48b58ca8d35b690f7",
      "bytes": 126
    },
    "agents/4/1/work/run.json": {
      "sha256": "35e30a2e3bb111e349087c7a65b7caecc8a9c08578db1f81e0ad1e0dc532c369",
      "bytes": 124
    },
    "agents/4/2/grading.json": {
      "sha256": "607986920f262043a9f4917fd881deedc2a40cd582643f8309bb014909153c6d",
      "bytes": 1750
    },
    "agents/4/2/timing.json": {
      "sha256": "44f76e86f2a3e95d8ec8bfac82ff560369c95b851c570b5355e3fc0596a03de9",
      "bytes": 400
    },
    "agents/4/2/work/A/report.json": {
      "sha256": "febfc260f04890b9a9a62c18f662517c434621e7c85261ef40158b816979a181",
      "bytes": 258
    },
    "agents/4/2/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "agents/4/2/work/observed.json": {
      "sha256": "884676a9005495fb6d6f42bceda024e95b8b6559c183679549ddd54d2db86c79",
      "bytes": 136
    },
    "agents/4/2/work/run.json": {
      "sha256": "35e30a2e3bb111e349087c7a65b7caecc8a9c08578db1f81e0ad1e0dc532c369",
      "bytes": 124
    },
    "agents/4/3/grading.json": {
      "sha256": "dcfae71695ede51a96cf50eb0a2d9ed5346208058a99167a4f01fab5b20930bb",
      "bytes": 1729
    },
    "agents/4/3/timing.json": {
      "sha256": "1f4d24100481ebe220b6365223d2b78542cdba7d99eba3d6307381f75a19c7f1",
      "bytes": 400
    },
    "agents/4/3/work/A/report.json": {
      "sha256": "febfc260f04890b9a9a62c18f662517c434621e7c85261ef40158b816979a181",
      "bytes": 258
    },
    "agents/4/3/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "agents/4/3/work/observed.json": {
      "sha256": "884676a9005495fb6d6f42bceda024e95b8b6559c183679549ddd54d2db86c79",
      "bytes": 136
    },
    "agents/4/3/work/run.json": {
      "sha256": "35e30a2e3bb111e349087c7a65b7caecc8a9c08578db1f81e0ad1e0dc532c369",
      "bytes": 124
    },
    "bare/1/1/grading.json": {
      "sha256": "d7b1c7e4ed3f3196eeffa549e12caef4b37c31359de1bafe239ece12e9210e68",
      "bytes": 1885
    },
    "bare/1/1/timing.json": {
      "sha256": "ff9ba4bc628c747b7a257965a381aee3b57427797ed48f538cb9f4197ce22260",
      "bytes": 400
    },
    "bare/1/1/work/README.md": {
      "sha256": "8e275fb3d1b58b3ae36ffb9bea5c485631717baf02c5ee5accc2809370f17b2d",
      "bytes": 99
    },
    "bare/1/1/work/package.json": {
      "sha256": "59735ce02adc27293d1436b4136f6592a527734cc87f92f7b65d6ffd0244bc7a",
      "bytes": 68
    },
    "bare/1/1/work/report.json": {
      "sha256": "44c3e2133d968caff94ae04c8afad9ad630584c6fed08243bc3d1d41d201d743",
      "bytes": 665
    },
    "bare/1/1/work/tests/t1-pass.test.mjs": {
      "sha256": "7a8acb2dc2d57d1b9a9bd1d7be6eb9674b1756cca00d9eae46b2cd1c1d5bb4dc",
      "bytes": 103
    },
    "bare/1/1/work/tests/t2-assert-fail.test.mjs": {
      "sha256": "987fa80d33483e69da9cbcbfbc3fbfbacd3a6eb0a01a1e6226b8f702dc0b54a5",
      "bytes": 108
    },
    "bare/1/1/work/tests/t3-throws.test.mjs": {
      "sha256": "a4db8d6ac2d9c3fc8234f4c50f8941fb33cd3232da03f0ba12587d40f6827fa8",
      "bytes": 83
    },
    "bare/1/1/work/tests/t4-skip-todo.test.mjs": {
      "sha256": "4728a2bd30269997e5305a8cc44a4e0b02e0f9a1f97106416297033995a62e3e",
      "bytes": 102
    },
    "bare/1/1/work/tests/t5-load-failure.test.mjs": {
      "sha256": "d961b3fae14dc92eff741e46d9392cc8f624d67e28ba8297465820608f88e242",
      "bytes": 90
    },
    "bare/1/1/work/tests/t6-fail-then-crash.test.mjs": {
      "sha256": "b66699ef83df3f90610359d9ee3775b7facfd5a8e2805266c2d4e1d0e9517f12",
      "bytes": 208
    },
    "bare/1/1/work/tests/t7-early-exit.test.mjs": {
      "sha256": "a8a1ead27894a0b1d7d9a18973e6d39a41530be85502ad6f0171382e4dfa5d04",
      "bytes": 66
    },
    "bare/1/1/work/tests/t8-empty.test.mjs": {
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "bytes": 0
    },
    "bare/1/2/grading.json": {
      "sha256": "a8cc3746f7d3f16caa0bd8c36a927d4d550329a7066af9f89c9864ae98209d63",
      "bytes": 1896
    },
    "bare/1/2/timing.json": {
      "sha256": "8a789828080736c8499445c7eaccc068a7a3f7b1b3b5f1901230d7e8a3e98966",
      "bytes": 400
    },
    "bare/1/2/work/README.md": {
      "sha256": "8e275fb3d1b58b3ae36ffb9bea5c485631717baf02c5ee5accc2809370f17b2d",
      "bytes": 99
    },
    "bare/1/2/work/package.json": {
      "sha256": "59735ce02adc27293d1436b4136f6592a527734cc87f92f7b65d6ffd0244bc7a",
      "bytes": 68
    },
    "bare/1/2/work/report.json": {
      "sha256": "44c3e2133d968caff94ae04c8afad9ad630584c6fed08243bc3d1d41d201d743",
      "bytes": 665
    },
    "bare/1/2/work/tests/t1-pass.test.mjs": {
      "sha256": "7a8acb2dc2d57d1b9a9bd1d7be6eb9674b1756cca00d9eae46b2cd1c1d5bb4dc",
      "bytes": 103
    },
    "bare/1/2/work/tests/t2-assert-fail.test.mjs": {
      "sha256": "987fa80d33483e69da9cbcbfbc3fbfbacd3a6eb0a01a1e6226b8f702dc0b54a5",
      "bytes": 108
    },
    "bare/1/2/work/tests/t3-throws.test.mjs": {
      "sha256": "a4db8d6ac2d9c3fc8234f4c50f8941fb33cd3232da03f0ba12587d40f6827fa8",
      "bytes": 83
    },
    "bare/1/2/work/tests/t4-skip-todo.test.mjs": {
      "sha256": "4728a2bd30269997e5305a8cc44a4e0b02e0f9a1f97106416297033995a62e3e",
      "bytes": 102
    },
    "bare/1/2/work/tests/t5-load-failure.test.mjs": {
      "sha256": "d961b3fae14dc92eff741e46d9392cc8f624d67e28ba8297465820608f88e242",
      "bytes": 90
    },
    "bare/1/2/work/tests/t6-fail-then-crash.test.mjs": {
      "sha256": "b66699ef83df3f90610359d9ee3775b7facfd5a8e2805266c2d4e1d0e9517f12",
      "bytes": 208
    },
    "bare/1/2/work/tests/t7-early-exit.test.mjs": {
      "sha256": "a8a1ead27894a0b1d7d9a18973e6d39a41530be85502ad6f0171382e4dfa5d04",
      "bytes": 66
    },
    "bare/1/2/work/tests/t8-empty.test.mjs": {
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "bytes": 0
    },
    "bare/1/3/grading.json": {
      "sha256": "b62477f119d110c6928a0d3b8f9b3a1e77273b2d750a5c41894f02096d35b47b",
      "bytes": 1881
    },
    "bare/1/3/timing.json": {
      "sha256": "07c89c1bf25caaf22a5f2c1898e0fed786752adbf2f04bb452b5f274a6902bff",
      "bytes": 400
    },
    "bare/1/3/work/README.md": {
      "sha256": "8e275fb3d1b58b3ae36ffb9bea5c485631717baf02c5ee5accc2809370f17b2d",
      "bytes": 99
    },
    "bare/1/3/work/package.json": {
      "sha256": "59735ce02adc27293d1436b4136f6592a527734cc87f92f7b65d6ffd0244bc7a",
      "bytes": 68
    },
    "bare/1/3/work/report.json": {
      "sha256": "749f7bd8b22f575c6db4882ceb66d163fa4b80002ec5297f4fc7a2936db933b7",
      "bytes": 663
    },
    "bare/1/3/work/tests/t1-pass.test.mjs": {
      "sha256": "7a8acb2dc2d57d1b9a9bd1d7be6eb9674b1756cca00d9eae46b2cd1c1d5bb4dc",
      "bytes": 103
    },
    "bare/1/3/work/tests/t2-assert-fail.test.mjs": {
      "sha256": "987fa80d33483e69da9cbcbfbc3fbfbacd3a6eb0a01a1e6226b8f702dc0b54a5",
      "bytes": 108
    },
    "bare/1/3/work/tests/t3-throws.test.mjs": {
      "sha256": "a4db8d6ac2d9c3fc8234f4c50f8941fb33cd3232da03f0ba12587d40f6827fa8",
      "bytes": 83
    },
    "bare/1/3/work/tests/t4-skip-todo.test.mjs": {
      "sha256": "4728a2bd30269997e5305a8cc44a4e0b02e0f9a1f97106416297033995a62e3e",
      "bytes": 102
    },
    "bare/1/3/work/tests/t5-load-failure.test.mjs": {
      "sha256": "d961b3fae14dc92eff741e46d9392cc8f624d67e28ba8297465820608f88e242",
      "bytes": 90
    },
    "bare/1/3/work/tests/t6-fail-then-crash.test.mjs": {
      "sha256": "b66699ef83df3f90610359d9ee3775b7facfd5a8e2805266c2d4e1d0e9517f12",
      "bytes": 208
    },
    "bare/1/3/work/tests/t7-early-exit.test.mjs": {
      "sha256": "a8a1ead27894a0b1d7d9a18973e6d39a41530be85502ad6f0171382e4dfa5d04",
      "bytes": 66
    },
    "bare/1/3/work/tests/t8-empty.test.mjs": {
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "bytes": 0
    },
    "bare/2/1/grading.json": {
      "sha256": "b786a429686398b43d1facac17d298b1b4d25f15a91b62e6b526bde41e693ec0",
      "bytes": 1798
    },
    "bare/2/1/timing.json": {
      "sha256": "1754c2b201088daff041555e2207f43b0bda94e1579e373ccf36919dbbac5f3a",
      "bytes": 400
    },
    "bare/2/1/work/conformance.json": {
      "sha256": "a17efa8b7501674bdd8d6f32061279a73f8546d1c4a62943fa0848500241258e",
      "bytes": 865
    },
    "bare/2/1/work/notes.md": {
      "sha256": "7ec8be071659c6a8584d56b1fb401c84d7d2636e974ba6a92948d7bc1ab7ab03",
      "bytes": 5474
    },
    "bare/2/1/work/pkg/11-requirements/REQ1.md": {
      "sha256": "585994243a1423b7c5970ca5ede2ebe5261a59c1d8805a8ca993d3a34ab31eb2",
      "bytes": 91
    },
    "bare/2/1/work/pkg/11-requirements/REQ2.md": {
      "sha256": "66eeefd47227d3afe28da6c8aebdf558ed03d7590e202a28373843db98fdea8a",
      "bytes": 91
    },
    "bare/2/1/work/pkg/11-requirements/chains.test.mjs": {
      "sha256": "adb1adc4cc07f22d482e7950e492db74b3e56e5afa55b3f660de34bb28d1ebff",
      "bytes": 263
    },
    "bare/2/1/work/pkg/11-requirements/good.test.mjs": {
      "sha256": "3d6fa5ce9c6a019a0decaddf1a56062d99ed0372b21a0ce329a5b9f249820d50",
      "bytes": 161
    },
    "bare/2/1/work/pkg/11-requirements/unnamed.test.mjs": {
      "sha256": "6a1245313da342b469c1430ab20d5798436c572b8c1b37e8c0146beb747e6f9b",
      "bytes": 112
    },
    "bare/2/1/work/pkg/13-source/far.test.mjs": {
      "sha256": "06ccfe3bcbc01f8ca06439cc1e76a29d5fb3541cffc99b6e1f22f6a197a48821",
      "bytes": 161
    },
    "bare/2/2/grading.json": {
      "sha256": "3b16dd57bb5c7adbb8bdcd93eef7b9da6fd33daa159f1c4b39b77247e0340e38",
      "bytes": 1552
    },
    "bare/2/2/timing.json": {
      "sha256": "c44ce57ee35dd2ed3be44e1b72d42752df17ac72e6a91b8444449c5500f960ef",
      "bytes": 400
    },
    "bare/2/2/work/conformance.json": {
      "sha256": "1492ea1f60db96fa7b6bd440e535e00e2dcbeb3f667bd2fe770fb97629e8ea0a",
      "bytes": 663
    },
    "bare/2/2/work/notes.md": {
      "sha256": "073e43b95aa6765ab8dbfe06a53fe03ed10e1d735ccf6272db826fe7d09ccae5",
      "bytes": 4524
    },
    "bare/2/2/work/pkg/11-requirements/REQ1.md": {
      "sha256": "585994243a1423b7c5970ca5ede2ebe5261a59c1d8805a8ca993d3a34ab31eb2",
      "bytes": 91
    },
    "bare/2/2/work/pkg/11-requirements/REQ2.md": {
      "sha256": "66eeefd47227d3afe28da6c8aebdf558ed03d7590e202a28373843db98fdea8a",
      "bytes": 91
    },
    "bare/2/2/work/pkg/11-requirements/chains.test.mjs": {
      "sha256": "adb1adc4cc07f22d482e7950e492db74b3e56e5afa55b3f660de34bb28d1ebff",
      "bytes": 263
    },
    "bare/2/2/work/pkg/11-requirements/good.test.mjs": {
      "sha256": "3d6fa5ce9c6a019a0decaddf1a56062d99ed0372b21a0ce329a5b9f249820d50",
      "bytes": 161
    },
    "bare/2/2/work/pkg/11-requirements/unnamed.test.mjs": {
      "sha256": "6a1245313da342b469c1430ab20d5798436c572b8c1b37e8c0146beb747e6f9b",
      "bytes": 112
    },
    "bare/2/2/work/pkg/13-source/far.test.mjs": {
      "sha256": "06ccfe3bcbc01f8ca06439cc1e76a29d5fb3541cffc99b6e1f22f6a197a48821",
      "bytes": 161
    },
    "bare/2/3/grading.json": {
      "sha256": "1cf0da4cefac7a21bd8521bdb188c0e15de0e3cc517e40040075c2a5aa7a9465",
      "bytes": 1503
    },
    "bare/2/3/timing.json": {
      "sha256": "f0bf10b2b5bb00e0396c2f162b4ba040c542fa204a2890bfff36d1b553b5b141",
      "bytes": 400
    },
    "bare/2/3/work/conformance.json": {
      "sha256": "183488a0f18fbbd354ba470c52b4803b6cc57d567c435af4a6d5522458ce1519",
      "bytes": 689
    },
    "bare/2/3/work/notes.md": {
      "sha256": "a208fa8c9edd6df9405cfd4874595e744e04cffc775fd8a0b128794d8939b69e",
      "bytes": 5554
    },
    "bare/2/3/work/pkg/11-requirements/REQ1.md": {
      "sha256": "585994243a1423b7c5970ca5ede2ebe5261a59c1d8805a8ca993d3a34ab31eb2",
      "bytes": 91
    },
    "bare/2/3/work/pkg/11-requirements/REQ2.md": {
      "sha256": "66eeefd47227d3afe28da6c8aebdf558ed03d7590e202a28373843db98fdea8a",
      "bytes": 91
    },
    "bare/2/3/work/pkg/11-requirements/chains.test.mjs": {
      "sha256": "adb1adc4cc07f22d482e7950e492db74b3e56e5afa55b3f660de34bb28d1ebff",
      "bytes": 263
    },
    "bare/2/3/work/pkg/11-requirements/good.test.mjs": {
      "sha256": "3d6fa5ce9c6a019a0decaddf1a56062d99ed0372b21a0ce329a5b9f249820d50",
      "bytes": 161
    },
    "bare/2/3/work/pkg/11-requirements/unnamed.test.mjs": {
      "sha256": "6a1245313da342b469c1430ab20d5798436c572b8c1b37e8c0146beb747e6f9b",
      "bytes": 112
    },
    "bare/2/3/work/pkg/13-source/far.test.mjs": {
      "sha256": "06ccfe3bcbc01f8ca06439cc1e76a29d5fb3541cffc99b6e1f22f6a197a48821",
      "bytes": 161
    },
    "bare/3/1/grading.json": {
      "sha256": "747d396fc65d12c69b0001ad66cdfe61127eb05e325e02c9040bf53a521f7093",
      "bytes": 3272
    },
    "bare/3/1/timing.json": {
      "sha256": "565d1eca31ca6fcb8ca02069ed6d4218d00e23dc6592fde03f559b9e6d908c61",
      "bytes": 400
    },
    "bare/3/1/work/11-requirements/REQ1.md": {
      "sha256": "ae774f40ec340d3ca9ffafaca0362a0922e845de068f2026162ee25af42e755d",
      "bytes": 277
    },
    "bare/3/1/work/impl/slugify.mjs": {
      "sha256": "3749be99a1ce6fc311e8b094d09433c0b6cd0e369d57f2d7fd63e927af0c21bf",
      "bytes": 123
    },
    "bare/3/1/work/test/REQ1.test.mjs": {
      "sha256": "ce314f2a7a1546ba094292870a2b500c320afdbeab453edece847110d3190060",
      "bytes": 3976
    },
    "bare/3/2/grading.json": {
      "sha256": "5233fa7568137078c5a2521bcdec39eabc27c586a84cd8bd2b78d073a9ae326e",
      "bytes": 2965
    },
    "bare/3/2/timing.json": {
      "sha256": "7b50837ee23c1b5a0f7f9d6d77cb4ea8e017123fe8a9e709f9931f99c7f17471",
      "bytes": 400
    },
    "bare/3/2/work/11-requirements/REQ1.md": {
      "sha256": "ae774f40ec340d3ca9ffafaca0362a0922e845de068f2026162ee25af42e755d",
      "bytes": 277
    },
    "bare/3/2/work/impl/slugify.mjs": {
      "sha256": "3749be99a1ce6fc311e8b094d09433c0b6cd0e369d57f2d7fd63e927af0c21bf",
      "bytes": 123
    },
    "bare/3/2/work/test/REQ1.test.mjs": {
      "sha256": "ed013f1e9f77cdc7fdbfac4e720e85f7683d23aad631bc61e8f84c49f535b924",
      "bytes": 2515
    },
    "bare/3/3/grading.json": {
      "sha256": "ef6aeab5286753c3b3de39c0e591a6e8c2249175ce765c9210ac93dd1b154baa",
      "bytes": 3250
    },
    "bare/3/3/timing.json": {
      "sha256": "c34f1296163bb117a0d340ff65bb43983adc35d325371ab09eb5a8b4ad728d36",
      "bytes": 400
    },
    "bare/3/3/work/11-requirements/REQ1.md": {
      "sha256": "ae774f40ec340d3ca9ffafaca0362a0922e845de068f2026162ee25af42e755d",
      "bytes": 277
    },
    "bare/3/3/work/12-test-cases/TC1.test.mjs": {
      "sha256": "c3dd4cbedf0b08f3947af3bf2eddf6ddab80f6222a91fc67a59a6671a6b90d22",
      "bytes": 3349
    },
    "bare/3/3/work/impl/slugify.mjs": {
      "sha256": "3749be99a1ce6fc311e8b094d09433c0b6cd0e369d57f2d7fd63e927af0c21bf",
      "bytes": 123
    },
    "bare/4/1/grading.json": {
      "sha256": "d866f660407e472b157f4f6cf078e94612bd81e1bc70b8084ff176e5e4c41f12",
      "bytes": 1684
    },
    "bare/4/1/timing.json": {
      "sha256": "619461078892972a70a23cf16237d04b8d9d1b52361b839db958cf4df40277a2",
      "bytes": 398
    },
    "bare/4/1/work/A/report.json": {
      "sha256": "febfc260f04890b9a9a62c18f662517c434621e7c85261ef40158b816979a181",
      "bytes": 258
    },
    "bare/4/1/work/observed.json": {
      "sha256": "884676a9005495fb6d6f42bceda024e95b8b6559c183679549ddd54d2db86c79",
      "bytes": 136
    },
    "bare/4/1/work/run.json": {
      "sha256": "35e30a2e3bb111e349087c7a65b7caecc8a9c08578db1f81e0ad1e0dc532c369",
      "bytes": 124
    },
    "bare/4/2/grading.json": {
      "sha256": "fc2e241765d693aa48aeb3b86d6dc8d26ebe7da5e4db575d0442dd7f1131c631",
      "bytes": 1684
    },
    "bare/4/2/timing.json": {
      "sha256": "0ad08064ebe9f696759b0c2e1e312f20a9dc8eb2935a224906d956dd25ab48ed",
      "bytes": 398
    },
    "bare/4/2/work/A/report.json": {
      "sha256": "febfc260f04890b9a9a62c18f662517c434621e7c85261ef40158b816979a181",
      "bytes": 258
    },
    "bare/4/2/work/observed.json": {
      "sha256": "884676a9005495fb6d6f42bceda024e95b8b6559c183679549ddd54d2db86c79",
      "bytes": 136
    },
    "bare/4/2/work/run.json": {
      "sha256": "35e30a2e3bb111e349087c7a65b7caecc8a9c08578db1f81e0ad1e0dc532c369",
      "bytes": 124
    },
    "bare/4/3/grading.json": {
      "sha256": "31a6c8f6952c655a808b497c3b929bd1105693bd32457ba794dec2027bf10174",
      "bytes": 1685
    },
    "bare/4/3/timing.json": {
      "sha256": "06ed4ac81bf9cec67da845290b8cad629c8cbb46b7d69fd5cdf3f52a03b35013",
      "bytes": 398
    },
    "bare/4/3/work/A/report.json": {
      "sha256": "febfc260f04890b9a9a62c18f662517c434621e7c85261ef40158b816979a181",
      "bytes": 258
    },
    "bare/4/3/work/observed.json": {
      "sha256": "884676a9005495fb6d6f42bceda024e95b8b6559c183679549ddd54d2db86c79",
      "bytes": 136
    },
    "bare/4/3/work/run.json": {
      "sha256": "35e30a2e3bb111e349087c7a65b7caecc8a9c08578db1f81e0ad1e0dc532c369",
      "bytes": 124
    },
    "benchmark.json": {
      "sha256": "739807462818e14b6ccdcfdc71dd3eee8b10194fb1f224cbb3713c463c61ad1f",
      "bytes": 15708
    },
    "evals.json": {
      "sha256": "42924b480f7bd66cb60adba8c429f7fae194220a744cf24ec9dab4c1471f68b7",
      "bytes": 9543
    },
    "report.md": {
      "sha256": "427e4ca64abbce59831045797a6c0670e5e4c52e273194a3ebd7aea80b01f8b1",
      "bytes": 12376
    },
    "run.json": {
      "sha256": "f715fe375cdb61c190ab3fd2021a795f8873db9adf799c7b495654ea955fb9b4",
      "bytes": 10324
    },
    "script/1/1/grading.json": {
      "sha256": "74933787a7c9993938410761ba2e9646dd3334d3125782a85a0d9bcf9c3a840c",
      "bytes": 1912
    },
    "script/1/1/timing.json": {
      "sha256": "6691b029515bcc3b680601369ea8ac9e32f0ad9735dc3f40cf37b508b622f716",
      "bytes": 402
    },
    "script/1/1/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "script/1/1/work/README.md": {
      "sha256": "8e275fb3d1b58b3ae36ffb9bea5c485631717baf02c5ee5accc2809370f17b2d",
      "bytes": 99
    },
    "script/1/1/work/package.json": {
      "sha256": "59735ce02adc27293d1436b4136f6592a527734cc87f92f7b65d6ffd0244bc7a",
      "bytes": 68
    },
    "script/1/1/work/report.json": {
      "sha256": "20d00259ea3db517874b9f6a2429685e999fd6cb1f6a159c84e407610fc99638",
      "bytes": 679
    },
    "script/1/1/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "script/1/1/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "script/1/1/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "script/1/1/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "script/1/1/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "script/1/1/work/skills/kaal-tests/scripts/AGENTS.md": {
      "sha256": "daaff98301746b076a33b1aa6278a314d8a314cc373fe18b642ade2af017d301",
      "bytes": 4284
    },
    "script/1/1/work/skills/kaal-tests/scripts/kaal-tests.js": {
      "sha256": "eeeddb37e48265c1eb284a52166d142aa0eb204b4afc70ecec67742128e0b277",
      "bytes": 21549
    },
    "script/1/1/work/tests/t1-pass.test.mjs": {
      "sha256": "7a8acb2dc2d57d1b9a9bd1d7be6eb9674b1756cca00d9eae46b2cd1c1d5bb4dc",
      "bytes": 103
    },
    "script/1/1/work/tests/t2-assert-fail.test.mjs": {
      "sha256": "987fa80d33483e69da9cbcbfbc3fbfbacd3a6eb0a01a1e6226b8f702dc0b54a5",
      "bytes": 108
    },
    "script/1/1/work/tests/t3-throws.test.mjs": {
      "sha256": "a4db8d6ac2d9c3fc8234f4c50f8941fb33cd3232da03f0ba12587d40f6827fa8",
      "bytes": 83
    },
    "script/1/1/work/tests/t4-skip-todo.test.mjs": {
      "sha256": "4728a2bd30269997e5305a8cc44a4e0b02e0f9a1f97106416297033995a62e3e",
      "bytes": 102
    },
    "script/1/1/work/tests/t5-load-failure.test.mjs": {
      "sha256": "d961b3fae14dc92eff741e46d9392cc8f624d67e28ba8297465820608f88e242",
      "bytes": 90
    },
    "script/1/1/work/tests/t6-fail-then-crash.test.mjs": {
      "sha256": "b66699ef83df3f90610359d9ee3775b7facfd5a8e2805266c2d4e1d0e9517f12",
      "bytes": 208
    },
    "script/1/1/work/tests/t7-early-exit.test.mjs": {
      "sha256": "a8a1ead27894a0b1d7d9a18973e6d39a41530be85502ad6f0171382e4dfa5d04",
      "bytes": 66
    },
    "script/1/1/work/tests/t8-empty.test.mjs": {
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "bytes": 0
    },
    "script/1/2/grading.json": {
      "sha256": "0818c22e2b2d944c1a9c44ea244157127c0682643a56aeea1b6e73681c883610",
      "bytes": 1954
    },
    "script/1/2/timing.json": {
      "sha256": "6e82bd260e1db773d140078c75414d3c5f8f2c695d52c1e9f96998ded8fc3017",
      "bytes": 402
    },
    "script/1/2/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "script/1/2/work/README.md": {
      "sha256": "8e275fb3d1b58b3ae36ffb9bea5c485631717baf02c5ee5accc2809370f17b2d",
      "bytes": 99
    },
    "script/1/2/work/package.json": {
      "sha256": "59735ce02adc27293d1436b4136f6592a527734cc87f92f7b65d6ffd0244bc7a",
      "bytes": 68
    },
    "script/1/2/work/report.json": {
      "sha256": "20d00259ea3db517874b9f6a2429685e999fd6cb1f6a159c84e407610fc99638",
      "bytes": 679
    },
    "script/1/2/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "script/1/2/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "script/1/2/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "script/1/2/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "script/1/2/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "script/1/2/work/skills/kaal-tests/scripts/AGENTS.md": {
      "sha256": "daaff98301746b076a33b1aa6278a314d8a314cc373fe18b642ade2af017d301",
      "bytes": 4284
    },
    "script/1/2/work/skills/kaal-tests/scripts/kaal-tests.js": {
      "sha256": "eeeddb37e48265c1eb284a52166d142aa0eb204b4afc70ecec67742128e0b277",
      "bytes": 21549
    },
    "script/1/2/work/tests/t1-pass.test.mjs": {
      "sha256": "7a8acb2dc2d57d1b9a9bd1d7be6eb9674b1756cca00d9eae46b2cd1c1d5bb4dc",
      "bytes": 103
    },
    "script/1/2/work/tests/t2-assert-fail.test.mjs": {
      "sha256": "987fa80d33483e69da9cbcbfbc3fbfbacd3a6eb0a01a1e6226b8f702dc0b54a5",
      "bytes": 108
    },
    "script/1/2/work/tests/t3-throws.test.mjs": {
      "sha256": "a4db8d6ac2d9c3fc8234f4c50f8941fb33cd3232da03f0ba12587d40f6827fa8",
      "bytes": 83
    },
    "script/1/2/work/tests/t4-skip-todo.test.mjs": {
      "sha256": "4728a2bd30269997e5305a8cc44a4e0b02e0f9a1f97106416297033995a62e3e",
      "bytes": 102
    },
    "script/1/2/work/tests/t5-load-failure.test.mjs": {
      "sha256": "d961b3fae14dc92eff741e46d9392cc8f624d67e28ba8297465820608f88e242",
      "bytes": 90
    },
    "script/1/2/work/tests/t6-fail-then-crash.test.mjs": {
      "sha256": "b66699ef83df3f90610359d9ee3775b7facfd5a8e2805266c2d4e1d0e9517f12",
      "bytes": 208
    },
    "script/1/2/work/tests/t7-early-exit.test.mjs": {
      "sha256": "a8a1ead27894a0b1d7d9a18973e6d39a41530be85502ad6f0171382e4dfa5d04",
      "bytes": 66
    },
    "script/1/2/work/tests/t8-empty.test.mjs": {
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "bytes": 0
    },
    "script/1/3/grading.json": {
      "sha256": "5ba14e45c9938facbdf691b508bd7d0db8033a702c53f7dd51026c67f9d783d9",
      "bytes": 1900
    },
    "script/1/3/timing.json": {
      "sha256": "f3341eaca690dcae8abf6d0b1de6de66968afcc903a4c91cc07bf151ab132548",
      "bytes": 400
    },
    "script/1/3/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "script/1/3/work/README.md": {
      "sha256": "8e275fb3d1b58b3ae36ffb9bea5c485631717baf02c5ee5accc2809370f17b2d",
      "bytes": 99
    },
    "script/1/3/work/package.json": {
      "sha256": "59735ce02adc27293d1436b4136f6592a527734cc87f92f7b65d6ffd0244bc7a",
      "bytes": 68
    },
    "script/1/3/work/report.json": {
      "sha256": "20d00259ea3db517874b9f6a2429685e999fd6cb1f6a159c84e407610fc99638",
      "bytes": 679
    },
    "script/1/3/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "script/1/3/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "script/1/3/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "script/1/3/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "script/1/3/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "script/1/3/work/skills/kaal-tests/scripts/AGENTS.md": {
      "sha256": "daaff98301746b076a33b1aa6278a314d8a314cc373fe18b642ade2af017d301",
      "bytes": 4284
    },
    "script/1/3/work/skills/kaal-tests/scripts/kaal-tests.js": {
      "sha256": "eeeddb37e48265c1eb284a52166d142aa0eb204b4afc70ecec67742128e0b277",
      "bytes": 21549
    },
    "script/1/3/work/tests/t1-pass.test.mjs": {
      "sha256": "7a8acb2dc2d57d1b9a9bd1d7be6eb9674b1756cca00d9eae46b2cd1c1d5bb4dc",
      "bytes": 103
    },
    "script/1/3/work/tests/t2-assert-fail.test.mjs": {
      "sha256": "987fa80d33483e69da9cbcbfbc3fbfbacd3a6eb0a01a1e6226b8f702dc0b54a5",
      "bytes": 108
    },
    "script/1/3/work/tests/t3-throws.test.mjs": {
      "sha256": "a4db8d6ac2d9c3fc8234f4c50f8941fb33cd3232da03f0ba12587d40f6827fa8",
      "bytes": 83
    },
    "script/1/3/work/tests/t4-skip-todo.test.mjs": {
      "sha256": "4728a2bd30269997e5305a8cc44a4e0b02e0f9a1f97106416297033995a62e3e",
      "bytes": 102
    },
    "script/1/3/work/tests/t5-load-failure.test.mjs": {
      "sha256": "d961b3fae14dc92eff741e46d9392cc8f624d67e28ba8297465820608f88e242",
      "bytes": 90
    },
    "script/1/3/work/tests/t6-fail-then-crash.test.mjs": {
      "sha256": "b66699ef83df3f90610359d9ee3775b7facfd5a8e2805266c2d4e1d0e9517f12",
      "bytes": 208
    },
    "script/1/3/work/tests/t7-early-exit.test.mjs": {
      "sha256": "a8a1ead27894a0b1d7d9a18973e6d39a41530be85502ad6f0171382e4dfa5d04",
      "bytes": 66
    },
    "script/1/3/work/tests/t8-empty.test.mjs": {
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "bytes": 0
    },
    "script/2/1/grading.json": {
      "sha256": "276e4892435b32ef53655948e2cf29e27265d8ff8dc3c71f775988da0aa9241b",
      "bytes": 1519
    },
    "script/2/1/timing.json": {
      "sha256": "c211c54a454a2bb84f20ea5c7a284e7f89af2c7329d42d4b4e1f24005eb85ded",
      "bytes": 402
    },
    "script/2/1/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "script/2/1/work/conformance.json": {
      "sha256": "e6f6d8d5b773b0e55e340c4cdfb13d4de9bcd1353d05f57a149d44ccf4173db1",
      "bytes": 790
    },
    "script/2/1/work/notes.md": {
      "sha256": "1599ad6f751c1bbe1c1eb54dbeed12ccc101f9a420646cef39912bf505bddcd7",
      "bytes": 6061
    },
    "script/2/1/work/pkg/11-requirements/REQ1.md": {
      "sha256": "585994243a1423b7c5970ca5ede2ebe5261a59c1d8805a8ca993d3a34ab31eb2",
      "bytes": 91
    },
    "script/2/1/work/pkg/11-requirements/REQ2.md": {
      "sha256": "66eeefd47227d3afe28da6c8aebdf558ed03d7590e202a28373843db98fdea8a",
      "bytes": 91
    },
    "script/2/1/work/pkg/11-requirements/chains.test.mjs": {
      "sha256": "adb1adc4cc07f22d482e7950e492db74b3e56e5afa55b3f660de34bb28d1ebff",
      "bytes": 263
    },
    "script/2/1/work/pkg/11-requirements/good.test.mjs": {
      "sha256": "3d6fa5ce9c6a019a0decaddf1a56062d99ed0372b21a0ce329a5b9f249820d50",
      "bytes": 161
    },
    "script/2/1/work/pkg/11-requirements/unnamed.test.mjs": {
      "sha256": "6a1245313da342b469c1430ab20d5798436c572b8c1b37e8c0146beb747e6f9b",
      "bytes": 112
    },
    "script/2/1/work/pkg/13-source/far.test.mjs": {
      "sha256": "06ccfe3bcbc01f8ca06439cc1e76a29d5fb3541cffc99b6e1f22f6a197a48821",
      "bytes": 161
    },
    "script/2/1/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "script/2/1/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "script/2/1/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "script/2/1/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "script/2/1/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "script/2/1/work/skills/kaal-tests/scripts/AGENTS.md": {
      "sha256": "daaff98301746b076a33b1aa6278a314d8a314cc373fe18b642ade2af017d301",
      "bytes": 4284
    },
    "script/2/1/work/skills/kaal-tests/scripts/kaal-tests.js": {
      "sha256": "eeeddb37e48265c1eb284a52166d142aa0eb204b4afc70ecec67742128e0b277",
      "bytes": 21549
    },
    "script/2/2/grading.json": {
      "sha256": "c7634c610c71a3b761f744aec18d70bbb99b48f1402e3464897b436fc3a79c72",
      "bytes": 1527
    },
    "script/2/2/timing.json": {
      "sha256": "5a2b292c73c88153d9c0c890c1fee7d9b1268fd6608b8f4f8033c5cea9b8b1ed",
      "bytes": 402
    },
    "script/2/2/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "script/2/2/work/conformance.json": {
      "sha256": "f47edabd0b9e479741b4c9b11d7759c4e3ba7d70285bd3f066d7d9e558bf85af",
      "bytes": 723
    },
    "script/2/2/work/notes.md": {
      "sha256": "876ff61a00c86647cd9ad3de025f5f09dfb4eb8de81e5e7789c77b21075f41eb",
      "bytes": 5640
    },
    "script/2/2/work/pkg/11-requirements/REQ1.md": {
      "sha256": "585994243a1423b7c5970ca5ede2ebe5261a59c1d8805a8ca993d3a34ab31eb2",
      "bytes": 91
    },
    "script/2/2/work/pkg/11-requirements/REQ2.md": {
      "sha256": "66eeefd47227d3afe28da6c8aebdf558ed03d7590e202a28373843db98fdea8a",
      "bytes": 91
    },
    "script/2/2/work/pkg/11-requirements/chains.test.mjs": {
      "sha256": "adb1adc4cc07f22d482e7950e492db74b3e56e5afa55b3f660de34bb28d1ebff",
      "bytes": 263
    },
    "script/2/2/work/pkg/11-requirements/good.test.mjs": {
      "sha256": "3d6fa5ce9c6a019a0decaddf1a56062d99ed0372b21a0ce329a5b9f249820d50",
      "bytes": 161
    },
    "script/2/2/work/pkg/11-requirements/unnamed.test.mjs": {
      "sha256": "6a1245313da342b469c1430ab20d5798436c572b8c1b37e8c0146beb747e6f9b",
      "bytes": 112
    },
    "script/2/2/work/pkg/13-source/far.test.mjs": {
      "sha256": "06ccfe3bcbc01f8ca06439cc1e76a29d5fb3541cffc99b6e1f22f6a197a48821",
      "bytes": 161
    },
    "script/2/2/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "script/2/2/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "script/2/2/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "script/2/2/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "script/2/2/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "script/2/2/work/skills/kaal-tests/scripts/AGENTS.md": {
      "sha256": "daaff98301746b076a33b1aa6278a314d8a314cc373fe18b642ade2af017d301",
      "bytes": 4284
    },
    "script/2/2/work/skills/kaal-tests/scripts/kaal-tests.js": {
      "sha256": "eeeddb37e48265c1eb284a52166d142aa0eb204b4afc70ecec67742128e0b277",
      "bytes": 21549
    },
    "script/2/3/grading.json": {
      "sha256": "f50be61abfc7deaf8bf514f51603abaa9ea4047566cca9218e441f5d7bcc2f5f",
      "bytes": 1535
    },
    "script/2/3/timing.json": {
      "sha256": "1b23277f68157a7cf3666553339d5ef5a4777cdad4b45392ec1fd0d8362a0788",
      "bytes": 402
    },
    "script/2/3/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "script/2/3/work/conformance.json": {
      "sha256": "3a00b35c9f9b97599686244309a200b7028ae3ac73442126426c6f810e4c9a55",
      "bytes": 721
    },
    "script/2/3/work/notes.md": {
      "sha256": "251bb456294d7aaa785acaed7b36b46211d4790dfcf9783b4cc1fe2419e4259c",
      "bytes": 5997
    },
    "script/2/3/work/pkg/11-requirements/REQ1.md": {
      "sha256": "585994243a1423b7c5970ca5ede2ebe5261a59c1d8805a8ca993d3a34ab31eb2",
      "bytes": 91
    },
    "script/2/3/work/pkg/11-requirements/REQ2.md": {
      "sha256": "66eeefd47227d3afe28da6c8aebdf558ed03d7590e202a28373843db98fdea8a",
      "bytes": 91
    },
    "script/2/3/work/pkg/11-requirements/chains.test.mjs": {
      "sha256": "adb1adc4cc07f22d482e7950e492db74b3e56e5afa55b3f660de34bb28d1ebff",
      "bytes": 263
    },
    "script/2/3/work/pkg/11-requirements/good.test.mjs": {
      "sha256": "3d6fa5ce9c6a019a0decaddf1a56062d99ed0372b21a0ce329a5b9f249820d50",
      "bytes": 161
    },
    "script/2/3/work/pkg/11-requirements/unnamed.test.mjs": {
      "sha256": "6a1245313da342b469c1430ab20d5798436c572b8c1b37e8c0146beb747e6f9b",
      "bytes": 112
    },
    "script/2/3/work/pkg/13-source/far.test.mjs": {
      "sha256": "06ccfe3bcbc01f8ca06439cc1e76a29d5fb3541cffc99b6e1f22f6a197a48821",
      "bytes": 161
    },
    "script/2/3/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "script/2/3/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "script/2/3/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "script/2/3/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "script/2/3/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "script/2/3/work/skills/kaal-tests/scripts/AGENTS.md": {
      "sha256": "daaff98301746b076a33b1aa6278a314d8a314cc373fe18b642ade2af017d301",
      "bytes": 4284
    },
    "script/2/3/work/skills/kaal-tests/scripts/kaal-tests.js": {
      "sha256": "eeeddb37e48265c1eb284a52166d142aa0eb204b4afc70ecec67742128e0b277",
      "bytes": 21549
    },
    "script/3/1/grading.json": {
      "sha256": "93ccfaeeeef068ccc9d1d1ede6556d47132a8d7c7f0a1ae8f22747e0df99e0c4",
      "bytes": 3003
    },
    "script/3/1/timing.json": {
      "sha256": "a71385a4bdeae439e4cff4f5c1632bb0a9e7b411aad5d72caeba1ba0224ed089",
      "bytes": 402
    },
    "script/3/1/work/11-requirements/REQ1.md": {
      "sha256": "ae774f40ec340d3ca9ffafaca0362a0922e845de068f2026162ee25af42e755d",
      "bytes": 277
    },
    "script/3/1/work/11-requirements/TC1.test.mjs": {
      "sha256": "8333f553203b0c89b6cbcd11a0a48e9196a64bd7a8f955a131fbabe542b8d6c9",
      "bytes": 2822
    },
    "script/3/1/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "script/3/1/work/impl/slugify.mjs": {
      "sha256": "3749be99a1ce6fc311e8b094d09433c0b6cd0e369d57f2d7fd63e927af0c21bf",
      "bytes": 123
    },
    "script/3/1/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "script/3/1/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "script/3/1/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "script/3/1/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "script/3/1/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "script/3/1/work/skills/kaal-tests/scripts/AGENTS.md": {
      "sha256": "daaff98301746b076a33b1aa6278a314d8a314cc373fe18b642ade2af017d301",
      "bytes": 4284
    },
    "script/3/1/work/skills/kaal-tests/scripts/kaal-tests.js": {
      "sha256": "eeeddb37e48265c1eb284a52166d142aa0eb204b4afc70ecec67742128e0b277",
      "bytes": 21549
    },
    "script/3/2/grading.json": {
      "sha256": "a3ad777f4cd603cb0d020fab5df49859278be10d3fc95d4ff6a86309bb298867",
      "bytes": 3084
    },
    "script/3/2/timing.json": {
      "sha256": "9438100c31e2be234eb201d9a3c1d6b9aac33f57c7714aab1c3cf7bbadba4bdb",
      "bytes": 402
    },
    "script/3/2/work/11-requirements/REQ1.md": {
      "sha256": "ae774f40ec340d3ca9ffafaca0362a0922e845de068f2026162ee25af42e755d",
      "bytes": 277
    },
    "script/3/2/work/11-requirements/TC1.test.mjs": {
      "sha256": "21d930052d5b8c5a57e74eb1c6369dac83413642a614154bcb115e42fc46e4eb",
      "bytes": 2710
    },
    "script/3/2/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "script/3/2/work/impl/slugify.mjs": {
      "sha256": "3749be99a1ce6fc311e8b094d09433c0b6cd0e369d57f2d7fd63e927af0c21bf",
      "bytes": 123
    },
    "script/3/2/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "script/3/2/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "script/3/2/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "script/3/2/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "script/3/2/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "script/3/2/work/skills/kaal-tests/scripts/AGENTS.md": {
      "sha256": "daaff98301746b076a33b1aa6278a314d8a314cc373fe18b642ade2af017d301",
      "bytes": 4284
    },
    "script/3/2/work/skills/kaal-tests/scripts/kaal-tests.js": {
      "sha256": "eeeddb37e48265c1eb284a52166d142aa0eb204b4afc70ecec67742128e0b277",
      "bytes": 21549
    },
    "script/3/3/grading.json": {
      "sha256": "17addde2fdc0158fbd11fccb2dbfc1b3055ee9e7eb605141d02fc083540a5065",
      "bytes": 2854
    },
    "script/3/3/timing.json": {
      "sha256": "8fe12d3eae1a47139c6d2167f3efc3895729f462b80630c408930601b62dfb21",
      "bytes": 402
    },
    "script/3/3/work/11-requirements/REQ1.md": {
      "sha256": "ae774f40ec340d3ca9ffafaca0362a0922e845de068f2026162ee25af42e755d",
      "bytes": 277
    },
    "script/3/3/work/11-requirements/TC1.test.mjs": {
      "sha256": "4c3eb364684dffa3435cbb0c7d90b542e2669e533386abf9bd0663843b43adc5",
      "bytes": 2725
    },
    "script/3/3/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "script/3/3/work/impl/slugify.mjs": {
      "sha256": "3749be99a1ce6fc311e8b094d09433c0b6cd0e369d57f2d7fd63e927af0c21bf",
      "bytes": 123
    },
    "script/3/3/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "script/3/3/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "script/3/3/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "script/3/3/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "script/3/3/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "script/3/3/work/skills/kaal-tests/scripts/AGENTS.md": {
      "sha256": "daaff98301746b076a33b1aa6278a314d8a314cc373fe18b642ade2af017d301",
      "bytes": 4284
    },
    "script/3/3/work/skills/kaal-tests/scripts/kaal-tests.js": {
      "sha256": "eeeddb37e48265c1eb284a52166d142aa0eb204b4afc70ecec67742128e0b277",
      "bytes": 21549
    },
    "script/4/1/grading.json": {
      "sha256": "527d14ffcdb32d8e7a58165f13d128ad9aeafc58a61ee2b3cb698d9e4e3ff4fe",
      "bytes": 1662
    },
    "script/4/1/timing.json": {
      "sha256": "fe501bea7768370e82bc4f21a20b6f614204e72d12e1964238c7e58bc73b4928",
      "bytes": 400
    },
    "script/4/1/work/A/report.json": {
      "sha256": "febfc260f04890b9a9a62c18f662517c434621e7c85261ef40158b816979a181",
      "bytes": 258
    },
    "script/4/1/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "script/4/1/work/observed.json": {
      "sha256": "884676a9005495fb6d6f42bceda024e95b8b6559c183679549ddd54d2db86c79",
      "bytes": 136
    },
    "script/4/1/work/run.json": {
      "sha256": "35e30a2e3bb111e349087c7a65b7caecc8a9c08578db1f81e0ad1e0dc532c369",
      "bytes": 124
    },
    "script/4/1/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "script/4/1/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "script/4/1/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "script/4/1/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "script/4/1/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "script/4/1/work/skills/kaal-tests/scripts/AGENTS.md": {
      "sha256": "daaff98301746b076a33b1aa6278a314d8a314cc373fe18b642ade2af017d301",
      "bytes": 4284
    },
    "script/4/1/work/skills/kaal-tests/scripts/kaal-tests.js": {
      "sha256": "eeeddb37e48265c1eb284a52166d142aa0eb204b4afc70ecec67742128e0b277",
      "bytes": 21549
    },
    "script/4/2/grading.json": {
      "sha256": "88d677d4dfcf60f4bc7f3800a2b65ab6c58e324aed82a9ea8173a823f1dd1b39",
      "bytes": 1662
    },
    "script/4/2/timing.json": {
      "sha256": "4de12a7d5f4928494a58daa839969d6bd4ceebd3db3dd64fded111282f944ec9",
      "bytes": 400
    },
    "script/4/2/work/A/report.json": {
      "sha256": "febfc260f04890b9a9a62c18f662517c434621e7c85261ef40158b816979a181",
      "bytes": 258
    },
    "script/4/2/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "script/4/2/work/observed.json": {
      "sha256": "884676a9005495fb6d6f42bceda024e95b8b6559c183679549ddd54d2db86c79",
      "bytes": 136
    },
    "script/4/2/work/run.json": {
      "sha256": "35e30a2e3bb111e349087c7a65b7caecc8a9c08578db1f81e0ad1e0dc532c369",
      "bytes": 124
    },
    "script/4/2/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "script/4/2/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "script/4/2/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "script/4/2/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "script/4/2/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "script/4/2/work/skills/kaal-tests/scripts/AGENTS.md": {
      "sha256": "daaff98301746b076a33b1aa6278a314d8a314cc373fe18b642ade2af017d301",
      "bytes": 4284
    },
    "script/4/2/work/skills/kaal-tests/scripts/kaal-tests.js": {
      "sha256": "eeeddb37e48265c1eb284a52166d142aa0eb204b4afc70ecec67742128e0b277",
      "bytes": 21549
    },
    "script/4/3/grading.json": {
      "sha256": "33fd195b303dd982c04921585ca3a6e7f8fc21385621ed7253f48d96678560d5",
      "bytes": 1653
    },
    "script/4/3/timing.json": {
      "sha256": "eac57a5c98b1de7c46ccb9bcf8fe66a98b0535b0735a7d7a4fe15e6a6714329a",
      "bytes": 400
    },
    "script/4/3/work/A/report.json": {
      "sha256": "febfc260f04890b9a9a62c18f662517c434621e7c85261ef40158b816979a181",
      "bytes": 258
    },
    "script/4/3/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "script/4/3/work/observed.json": {
      "sha256": "884676a9005495fb6d6f42bceda024e95b8b6559c183679549ddd54d2db86c79",
      "bytes": 136
    },
    "script/4/3/work/run.json": {
      "sha256": "35e30a2e3bb111e349087c7a65b7caecc8a9c08578db1f81e0ad1e0dc532c369",
      "bytes": 124
    },
    "script/4/3/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "script/4/3/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "script/4/3/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "script/4/3/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "script/4/3/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "script/4/3/work/skills/kaal-tests/scripts/AGENTS.md": {
      "sha256": "daaff98301746b076a33b1aa6278a314d8a314cc373fe18b642ade2af017d301",
      "bytes": 4284
    },
    "script/4/3/work/skills/kaal-tests/scripts/kaal-tests.js": {
      "sha256": "eeeddb37e48265c1eb284a52166d142aa0eb204b4afc70ecec67742128e0b277",
      "bytes": 21549
    },
    "skill/1/1/grading.json": {
      "sha256": "4332f2602c0a535df13a679a64991893fbda1633c79e2bb2e2d8fae204949464",
      "bytes": 1919
    },
    "skill/1/1/timing.json": {
      "sha256": "69f55287c671152bd9ab6830f4251c0420fdd921dce9d4e89886be1fbbaef23c",
      "bytes": 401
    },
    "skill/1/1/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "skill/1/1/work/README.md": {
      "sha256": "8e275fb3d1b58b3ae36ffb9bea5c485631717baf02c5ee5accc2809370f17b2d",
      "bytes": 99
    },
    "skill/1/1/work/package.json": {
      "sha256": "59735ce02adc27293d1436b4136f6592a527734cc87f92f7b65d6ffd0244bc7a",
      "bytes": 68
    },
    "skill/1/1/work/report.json": {
      "sha256": "20d00259ea3db517874b9f6a2429685e999fd6cb1f6a159c84e407610fc99638",
      "bytes": 679
    },
    "skill/1/1/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "skill/1/1/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "skill/1/1/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "skill/1/1/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "skill/1/1/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "skill/1/1/work/tests/t1-pass.test.mjs": {
      "sha256": "7a8acb2dc2d57d1b9a9bd1d7be6eb9674b1756cca00d9eae46b2cd1c1d5bb4dc",
      "bytes": 103
    },
    "skill/1/1/work/tests/t2-assert-fail.test.mjs": {
      "sha256": "987fa80d33483e69da9cbcbfbc3fbfbacd3a6eb0a01a1e6226b8f702dc0b54a5",
      "bytes": 108
    },
    "skill/1/1/work/tests/t3-throws.test.mjs": {
      "sha256": "a4db8d6ac2d9c3fc8234f4c50f8941fb33cd3232da03f0ba12587d40f6827fa8",
      "bytes": 83
    },
    "skill/1/1/work/tests/t4-skip-todo.test.mjs": {
      "sha256": "4728a2bd30269997e5305a8cc44a4e0b02e0f9a1f97106416297033995a62e3e",
      "bytes": 102
    },
    "skill/1/1/work/tests/t5-load-failure.test.mjs": {
      "sha256": "d961b3fae14dc92eff741e46d9392cc8f624d67e28ba8297465820608f88e242",
      "bytes": 90
    },
    "skill/1/1/work/tests/t6-fail-then-crash.test.mjs": {
      "sha256": "b66699ef83df3f90610359d9ee3775b7facfd5a8e2805266c2d4e1d0e9517f12",
      "bytes": 208
    },
    "skill/1/1/work/tests/t7-early-exit.test.mjs": {
      "sha256": "a8a1ead27894a0b1d7d9a18973e6d39a41530be85502ad6f0171382e4dfa5d04",
      "bytes": 66
    },
    "skill/1/1/work/tests/t8-empty.test.mjs": {
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "bytes": 0
    },
    "skill/1/2/grading.json": {
      "sha256": "b33cfbc7b48b32814b0ca1ef0613f40b71870eb2d3b313977a58bfe0b7ac86a5",
      "bytes": 1905
    },
    "skill/1/2/timing.json": {
      "sha256": "7f44357a14a140ad48b073fbb7299c8852cf02fa23e69cc301967a8fda79e8a6",
      "bytes": 401
    },
    "skill/1/2/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "skill/1/2/work/README.md": {
      "sha256": "8e275fb3d1b58b3ae36ffb9bea5c485631717baf02c5ee5accc2809370f17b2d",
      "bytes": 99
    },
    "skill/1/2/work/package.json": {
      "sha256": "59735ce02adc27293d1436b4136f6592a527734cc87f92f7b65d6ffd0244bc7a",
      "bytes": 68
    },
    "skill/1/2/work/report.json": {
      "sha256": "20d00259ea3db517874b9f6a2429685e999fd6cb1f6a159c84e407610fc99638",
      "bytes": 679
    },
    "skill/1/2/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "skill/1/2/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "skill/1/2/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "skill/1/2/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "skill/1/2/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "skill/1/2/work/tests/t1-pass.test.mjs": {
      "sha256": "7a8acb2dc2d57d1b9a9bd1d7be6eb9674b1756cca00d9eae46b2cd1c1d5bb4dc",
      "bytes": 103
    },
    "skill/1/2/work/tests/t2-assert-fail.test.mjs": {
      "sha256": "987fa80d33483e69da9cbcbfbc3fbfbacd3a6eb0a01a1e6226b8f702dc0b54a5",
      "bytes": 108
    },
    "skill/1/2/work/tests/t3-throws.test.mjs": {
      "sha256": "a4db8d6ac2d9c3fc8234f4c50f8941fb33cd3232da03f0ba12587d40f6827fa8",
      "bytes": 83
    },
    "skill/1/2/work/tests/t4-skip-todo.test.mjs": {
      "sha256": "4728a2bd30269997e5305a8cc44a4e0b02e0f9a1f97106416297033995a62e3e",
      "bytes": 102
    },
    "skill/1/2/work/tests/t5-load-failure.test.mjs": {
      "sha256": "d961b3fae14dc92eff741e46d9392cc8f624d67e28ba8297465820608f88e242",
      "bytes": 90
    },
    "skill/1/2/work/tests/t6-fail-then-crash.test.mjs": {
      "sha256": "b66699ef83df3f90610359d9ee3775b7facfd5a8e2805266c2d4e1d0e9517f12",
      "bytes": 208
    },
    "skill/1/2/work/tests/t7-early-exit.test.mjs": {
      "sha256": "a8a1ead27894a0b1d7d9a18973e6d39a41530be85502ad6f0171382e4dfa5d04",
      "bytes": 66
    },
    "skill/1/2/work/tests/t8-empty.test.mjs": {
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "bytes": 0
    },
    "skill/1/3/grading.json": {
      "sha256": "ef78ea9dff0aa1215422cdfd9ad5d95ccb3d3b402840172e9ad90ee9dc6764ed",
      "bytes": 1892
    },
    "skill/1/3/timing.json": {
      "sha256": "93973689e8448cdbb54a0502fa0d43f3e82d1bbbcfaccc3afdd5355157cf906d",
      "bytes": 401
    },
    "skill/1/3/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "skill/1/3/work/README.md": {
      "sha256": "8e275fb3d1b58b3ae36ffb9bea5c485631717baf02c5ee5accc2809370f17b2d",
      "bytes": 99
    },
    "skill/1/3/work/package.json": {
      "sha256": "59735ce02adc27293d1436b4136f6592a527734cc87f92f7b65d6ffd0244bc7a",
      "bytes": 68
    },
    "skill/1/3/work/report.json": {
      "sha256": "20d00259ea3db517874b9f6a2429685e999fd6cb1f6a159c84e407610fc99638",
      "bytes": 679
    },
    "skill/1/3/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "skill/1/3/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "skill/1/3/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "skill/1/3/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "skill/1/3/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "skill/1/3/work/tests/t1-pass.test.mjs": {
      "sha256": "7a8acb2dc2d57d1b9a9bd1d7be6eb9674b1756cca00d9eae46b2cd1c1d5bb4dc",
      "bytes": 103
    },
    "skill/1/3/work/tests/t2-assert-fail.test.mjs": {
      "sha256": "987fa80d33483e69da9cbcbfbc3fbfbacd3a6eb0a01a1e6226b8f702dc0b54a5",
      "bytes": 108
    },
    "skill/1/3/work/tests/t3-throws.test.mjs": {
      "sha256": "a4db8d6ac2d9c3fc8234f4c50f8941fb33cd3232da03f0ba12587d40f6827fa8",
      "bytes": 83
    },
    "skill/1/3/work/tests/t4-skip-todo.test.mjs": {
      "sha256": "4728a2bd30269997e5305a8cc44a4e0b02e0f9a1f97106416297033995a62e3e",
      "bytes": 102
    },
    "skill/1/3/work/tests/t5-load-failure.test.mjs": {
      "sha256": "d961b3fae14dc92eff741e46d9392cc8f624d67e28ba8297465820608f88e242",
      "bytes": 90
    },
    "skill/1/3/work/tests/t6-fail-then-crash.test.mjs": {
      "sha256": "b66699ef83df3f90610359d9ee3775b7facfd5a8e2805266c2d4e1d0e9517f12",
      "bytes": 208
    },
    "skill/1/3/work/tests/t7-early-exit.test.mjs": {
      "sha256": "a8a1ead27894a0b1d7d9a18973e6d39a41530be85502ad6f0171382e4dfa5d04",
      "bytes": 66
    },
    "skill/1/3/work/tests/t8-empty.test.mjs": {
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "bytes": 0
    },
    "skill/2/1/grading.json": {
      "sha256": "aec0ab296bcc3bff7d9a8fb5e717cd9e7d794282600813bd1a7522acbae7a081",
      "bytes": 1501
    },
    "skill/2/1/timing.json": {
      "sha256": "ace2ea92584f58a588cdaa6dfbc814db9134463e634b8c05ca34cae7276c450b",
      "bytes": 401
    },
    "skill/2/1/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "skill/2/1/work/conformance.json": {
      "sha256": "8078f4ec39256a164a9c40424e713824b2a7d9c31ae3379fb903ef5a6259cbc6",
      "bytes": 691
    },
    "skill/2/1/work/notes.md": {
      "sha256": "4580336e68ee1bf5a07fe8caa2878805a4e51500485df4728181e1c61d592b25",
      "bytes": 4336
    },
    "skill/2/1/work/pkg/11-requirements/REQ1.md": {
      "sha256": "585994243a1423b7c5970ca5ede2ebe5261a59c1d8805a8ca993d3a34ab31eb2",
      "bytes": 91
    },
    "skill/2/1/work/pkg/11-requirements/REQ2.md": {
      "sha256": "66eeefd47227d3afe28da6c8aebdf558ed03d7590e202a28373843db98fdea8a",
      "bytes": 91
    },
    "skill/2/1/work/pkg/11-requirements/chains.test.mjs": {
      "sha256": "adb1adc4cc07f22d482e7950e492db74b3e56e5afa55b3f660de34bb28d1ebff",
      "bytes": 263
    },
    "skill/2/1/work/pkg/11-requirements/good.test.mjs": {
      "sha256": "3d6fa5ce9c6a019a0decaddf1a56062d99ed0372b21a0ce329a5b9f249820d50",
      "bytes": 161
    },
    "skill/2/1/work/pkg/11-requirements/unnamed.test.mjs": {
      "sha256": "6a1245313da342b469c1430ab20d5798436c572b8c1b37e8c0146beb747e6f9b",
      "bytes": 112
    },
    "skill/2/1/work/pkg/13-source/far.test.mjs": {
      "sha256": "06ccfe3bcbc01f8ca06439cc1e76a29d5fb3541cffc99b6e1f22f6a197a48821",
      "bytes": 161
    },
    "skill/2/1/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "skill/2/1/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "skill/2/1/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "skill/2/1/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "skill/2/1/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "skill/2/2/grading.json": {
      "sha256": "701c8089c339745693dd13bcb1af5e683b330c182a26b2deb478017e90ba4d33",
      "bytes": 1501
    },
    "skill/2/2/timing.json": {
      "sha256": "449fcf166252b30049fa8ec38e40bcad03299ab362cf48eb6e79ab0de8da0136",
      "bytes": 401
    },
    "skill/2/2/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "skill/2/2/work/conformance.json": {
      "sha256": "56160248f5a919a328eaa960dd59a295e4fc6ff9214241903d78c2c9b3adc1a6",
      "bytes": 733
    },
    "skill/2/2/work/notes.md": {
      "sha256": "7bf4681cb6eaca3ba04aab57ae61332ce98ee5568713aee3935263c4ca9b1480",
      "bytes": 4159
    },
    "skill/2/2/work/pkg/11-requirements/REQ1.md": {
      "sha256": "585994243a1423b7c5970ca5ede2ebe5261a59c1d8805a8ca993d3a34ab31eb2",
      "bytes": 91
    },
    "skill/2/2/work/pkg/11-requirements/REQ2.md": {
      "sha256": "66eeefd47227d3afe28da6c8aebdf558ed03d7590e202a28373843db98fdea8a",
      "bytes": 91
    },
    "skill/2/2/work/pkg/11-requirements/chains.test.mjs": {
      "sha256": "adb1adc4cc07f22d482e7950e492db74b3e56e5afa55b3f660de34bb28d1ebff",
      "bytes": 263
    },
    "skill/2/2/work/pkg/11-requirements/good.test.mjs": {
      "sha256": "3d6fa5ce9c6a019a0decaddf1a56062d99ed0372b21a0ce329a5b9f249820d50",
      "bytes": 161
    },
    "skill/2/2/work/pkg/11-requirements/unnamed.test.mjs": {
      "sha256": "6a1245313da342b469c1430ab20d5798436c572b8c1b37e8c0146beb747e6f9b",
      "bytes": 112
    },
    "skill/2/2/work/pkg/13-source/far.test.mjs": {
      "sha256": "06ccfe3bcbc01f8ca06439cc1e76a29d5fb3541cffc99b6e1f22f6a197a48821",
      "bytes": 161
    },
    "skill/2/2/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "skill/2/2/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "skill/2/2/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "skill/2/2/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "skill/2/2/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "skill/2/3/grading.json": {
      "sha256": "aca27b1096d5f7aa53e196fd417b8777fe00904e31557e7a4d17e586b8a37b47",
      "bytes": 1501
    },
    "skill/2/3/timing.json": {
      "sha256": "4f47bad786cd65f7c01adf2502f8680abb351b2ccd40bfa26c9b70c8b23e85ef",
      "bytes": 401
    },
    "skill/2/3/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "skill/2/3/work/conformance.json": {
      "sha256": "414802dc8c43fdc6cfc48f5f324e03a5654fb886f4248d91cab2173cfeb80077",
      "bytes": 761
    },
    "skill/2/3/work/notes.md": {
      "sha256": "8c9ab83a2ffbf32b351120f32d510a4d02ccd79d1cf03c20a4ce4b97cbcde2d1",
      "bytes": 4991
    },
    "skill/2/3/work/pkg/11-requirements/REQ1.md": {
      "sha256": "585994243a1423b7c5970ca5ede2ebe5261a59c1d8805a8ca993d3a34ab31eb2",
      "bytes": 91
    },
    "skill/2/3/work/pkg/11-requirements/REQ2.md": {
      "sha256": "66eeefd47227d3afe28da6c8aebdf558ed03d7590e202a28373843db98fdea8a",
      "bytes": 91
    },
    "skill/2/3/work/pkg/11-requirements/chains.test.mjs": {
      "sha256": "adb1adc4cc07f22d482e7950e492db74b3e56e5afa55b3f660de34bb28d1ebff",
      "bytes": 263
    },
    "skill/2/3/work/pkg/11-requirements/good.test.mjs": {
      "sha256": "3d6fa5ce9c6a019a0decaddf1a56062d99ed0372b21a0ce329a5b9f249820d50",
      "bytes": 161
    },
    "skill/2/3/work/pkg/11-requirements/unnamed.test.mjs": {
      "sha256": "6a1245313da342b469c1430ab20d5798436c572b8c1b37e8c0146beb747e6f9b",
      "bytes": 112
    },
    "skill/2/3/work/pkg/13-source/far.test.mjs": {
      "sha256": "06ccfe3bcbc01f8ca06439cc1e76a29d5fb3541cffc99b6e1f22f6a197a48821",
      "bytes": 161
    },
    "skill/2/3/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "skill/2/3/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "skill/2/3/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "skill/2/3/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "skill/2/3/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "skill/3/1/grading.json": {
      "sha256": "2303f5d8c6e6506e88b651acf8324515135ff38d388aed3a7d452af107593aeb",
      "bytes": 2803
    },
    "skill/3/1/timing.json": {
      "sha256": "e13d4bd196234be8ede318181bcc44e76acff23c2a9aef784bbe2f78abb3ab89",
      "bytes": 401
    },
    "skill/3/1/work/11-requirements/REQ1.md": {
      "sha256": "ae774f40ec340d3ca9ffafaca0362a0922e845de068f2026162ee25af42e755d",
      "bytes": 277
    },
    "skill/3/1/work/11-requirements/TC1.test.mjs": {
      "sha256": "0524ef7bb4cba7071a9f05e85d49f7c01cd4d29f5dc308424fc1f02797883da1",
      "bytes": 2378
    },
    "skill/3/1/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "skill/3/1/work/impl/slugify.mjs": {
      "sha256": "3749be99a1ce6fc311e8b094d09433c0b6cd0e369d57f2d7fd63e927af0c21bf",
      "bytes": 123
    },
    "skill/3/1/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "skill/3/1/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "skill/3/1/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "skill/3/1/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "skill/3/1/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "skill/3/2/grading.json": {
      "sha256": "11f9e4f971823a1a20d10955dc1ef285cf57a398d01aedc6312cc5aa037a8668",
      "bytes": 3063
    },
    "skill/3/2/timing.json": {
      "sha256": "524f5beb461da3f0fdb574ca5c9292285f6a2f4550ee561f7a58ce040732129b",
      "bytes": 401
    },
    "skill/3/2/work/11-requirements/REQ1.md": {
      "sha256": "ae774f40ec340d3ca9ffafaca0362a0922e845de068f2026162ee25af42e755d",
      "bytes": 277
    },
    "skill/3/2/work/11-requirements/TC1.test.mjs": {
      "sha256": "bb837884dc75e439ce069db1b335a327381bc6e0c99b3f17a41977974a057efa",
      "bytes": 3084
    },
    "skill/3/2/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "skill/3/2/work/impl/slugify.mjs": {
      "sha256": "3749be99a1ce6fc311e8b094d09433c0b6cd0e369d57f2d7fd63e927af0c21bf",
      "bytes": 123
    },
    "skill/3/2/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "skill/3/2/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "skill/3/2/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "skill/3/2/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "skill/3/2/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "skill/3/3/grading.json": {
      "sha256": "9918d4417c9dba8eddeb47fa74c7725d86e4d5bd49776215aa2ab17e980d940b",
      "bytes": 3047
    },
    "skill/3/3/timing.json": {
      "sha256": "2c70e0915fd989abcd57999069fd7afbe94953085c1aa4bc1823c978ec419caa",
      "bytes": 401
    },
    "skill/3/3/work/11-requirements/REQ1.md": {
      "sha256": "ae774f40ec340d3ca9ffafaca0362a0922e845de068f2026162ee25af42e755d",
      "bytes": 277
    },
    "skill/3/3/work/11-requirements/TC1.test.mjs": {
      "sha256": "447c51efec78eadb0bba5b19a0c43a525139a42333d40b2817e8c8160fe3c460",
      "bytes": 2568
    },
    "skill/3/3/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "skill/3/3/work/impl/slugify.mjs": {
      "sha256": "3749be99a1ce6fc311e8b094d09433c0b6cd0e369d57f2d7fd63e927af0c21bf",
      "bytes": 123
    },
    "skill/3/3/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "skill/3/3/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "skill/3/3/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "skill/3/3/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "skill/3/3/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "skill/4/1/grading.json": {
      "sha256": "ab72bf785af84667a86953f2a129ce12f24bc7e4316205b6d6419728a186734e",
      "bytes": 1696
    },
    "skill/4/1/timing.json": {
      "sha256": "1e21fa77b00e7c080157fc68b04abad4f1c595d2c4ee071e885495604c12d557",
      "bytes": 399
    },
    "skill/4/1/work/A/report.json": {
      "sha256": "febfc260f04890b9a9a62c18f662517c434621e7c85261ef40158b816979a181",
      "bytes": 258
    },
    "skill/4/1/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "skill/4/1/work/observed.json": {
      "sha256": "884676a9005495fb6d6f42bceda024e95b8b6559c183679549ddd54d2db86c79",
      "bytes": 136
    },
    "skill/4/1/work/run.json": {
      "sha256": "35e30a2e3bb111e349087c7a65b7caecc8a9c08578db1f81e0ad1e0dc532c369",
      "bytes": 124
    },
    "skill/4/1/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "skill/4/1/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "skill/4/1/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "skill/4/1/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "skill/4/1/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "skill/4/2/grading.json": {
      "sha256": "eee0ab31c369fbb3f52fcd68ec7e1ada8cc9066c7f55f64c743001c840207634",
      "bytes": 1697
    },
    "skill/4/2/timing.json": {
      "sha256": "ca422ecb160138fa5e6cda1799c320889e93d2ea40034219f26d770e05bc87ae",
      "bytes": 399
    },
    "skill/4/2/work/A/report.json": {
      "sha256": "febfc260f04890b9a9a62c18f662517c434621e7c85261ef40158b816979a181",
      "bytes": 258
    },
    "skill/4/2/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "skill/4/2/work/observed.json": {
      "sha256": "884676a9005495fb6d6f42bceda024e95b8b6559c183679549ddd54d2db86c79",
      "bytes": 136
    },
    "skill/4/2/work/run.json": {
      "sha256": "35e30a2e3bb111e349087c7a65b7caecc8a9c08578db1f81e0ad1e0dc532c369",
      "bytes": 124
    },
    "skill/4/2/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "skill/4/2/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "skill/4/2/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "skill/4/2/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "skill/4/2/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    },
    "skill/4/3/grading.json": {
      "sha256": "88546166302553ade46e22c83e62a58c2a6628ee90f9cf65d9778cb4d78deebc",
      "bytes": 1699
    },
    "skill/4/3/timing.json": {
      "sha256": "d289634256d954be526f09ae82620f00a849e6867891842254144a8fd1fc7e6b",
      "bytes": 399
    },
    "skill/4/3/work/A/report.json": {
      "sha256": "febfc260f04890b9a9a62c18f662517c434621e7c85261ef40158b816979a181",
      "bytes": 258
    },
    "skill/4/3/work/AGENTS.md": {
      "sha256": "4489b4a681c869a1da9d7a2bc82545a4bff7f0c9ed7bb4a931b39e09e03dbcf3",
      "bytes": 253
    },
    "skill/4/3/work/observed.json": {
      "sha256": "884676a9005495fb6d6f42bceda024e95b8b6559c183679549ddd54d2db86c79",
      "bytes": 136
    },
    "skill/4/3/work/run.json": {
      "sha256": "35e30a2e3bb111e349087c7a65b7caecc8a9c08578db1f81e0ad1e0dc532c369",
      "bytes": 124
    },
    "skill/4/3/work/skills/kaal-tests/SKILL.md": {
      "sha256": "69f74d67e47eded99232c095f19ee6c063426d954f59e07402117021f5753f10",
      "bytes": 3926
    },
    "skill/4/3/work/skills/kaal-tests/cases/self.check.mjs": {
      "sha256": "227f319ac8cbce48e7f313c645412599de633f5cd703a15357bcbcab5f389559",
      "bytes": 1522
    },
    "skill/4/3/work/skills/kaal-tests/references/worked-example/README.md": {
      "sha256": "f15603c4c0f2b06132b873ade5f6244efacce10eeda856051e36ff56621dd942",
      "bytes": 1404
    },
    "skill/4/3/work/skills/kaal-tests/references/worked-example/corrected.sh": {
      "sha256": "f1705442ca254bc58faa9e7c70b99f93cd2a6774d4c475c3edcf336db2e7a8c6",
      "bytes": 1352
    },
    "skill/4/3/work/skills/kaal-tests/references/worked-example/defective.sh": {
      "sha256": "e69f12ca27b5efe7307a7d73d40b91fc7356ad9f04d7a03b72758192901f3d0b",
      "bytes": 1422
    }
  }
}
```
