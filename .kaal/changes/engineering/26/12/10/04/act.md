# ACT - Engineering CHG36: the publishing decision step runs

This retrospective covers [CHG36](../../../../../../../engineering/.kaal/02-changes/CHG36/plan.md): PLAN [#4670](https://github.com/Kai-Hacks-AI/KAAL/pull/4670) and DO [#4671](https://github.com/Kai-Hacks-AI/KAAL/pull/4671). The decision that `kaal-publishing.yml` builds with jq now compiles (two parentheses in the `stage publishing` and `confirm publishing` rows), and TC613 runs the real guard step text in a temporary repository with the fields of the actual HOSTS rc.1 authorization: two acceptance Cases (stage, confirm) and ten refusal Cases, each refused with a `FAIL:` line and no decision written. Twelve of twelve pass; with the CHG28, CHG30, CHG32 and workflow Cases, sixty of sixty. The guard also ran locally against the real authorization on main (exit 0, stage and confirm). `.github/workflows/kaal-publishing.yml` is unchanged: its WIRE and any redispatch need the Owner's own go.

## Liked

- The Owner's direction was met with executable evidence: both acceptance and refusal, from the workflow's own text, with the environment faked and the behaviour not.

## Learned

- The first live dispatch (run 48537868019) failed safely in the guard, before anything could write. The CHG28 and CHG30 Cases executed only the text between `# guard-begin` and `# guard-end`; the decision jq and the dist-tag, registry and destination rules sit after the end marker, so nothing ever ran them. A Case that cuts a region proves only that region.
- Structural Cases (a literal or marker is present) are not evidence that code works.

## Lacked

- A reusable harness that runs one step of a workflow in a temporary repository with the runner's variables and fakes on PATH. TC613 rebuilds it by hand. The other steps of the publishing workflow (preflight, pack, stage, confirm) are not executed end to end by any Case, and no static gate parses the workflows or compiles their jq.

## Longed For

A Workflow Standard item that every decision path is executed by a Case before its WIRE, a step harness, and a static gate. They are proposed in the CTO response and are separate Changes, none started here.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. The WIRE of `.github/workflows/kaal-publishing.yml` and the redispatch of HOSTS 0.0.1-rc.1 are the Owner's separate decisions.
