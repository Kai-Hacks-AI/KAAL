# C61 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G151 | F255 | `ci.yml` runs every Hosting test file on 3 operating systems (observed: Hosting Linux, macOS, Windows; Acceptance and Guard on macOS and Windows); 50 Hosting test files under `packages/kaal-hosting/04-test`; the per-Case `platforms` hook of Hosting's portability test has 4 entries and none says a need for Windows or macOS | no record says which file needs which OS, so no run can be placed by need, and the saving is a guess |

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G167 | F255 | `engineering/placement/os-need.json` is a maintained record of the Hosting test files, equal to them exactly (T1923); 50 entries today | any Hosting DO that adds or moves a test file turns T1923 red, because Hosting cannot write the record and no order of two pull requests is green; closed by the declaration in each file, with discovery |
