---
id: CHG9
guid: 35447a2d-3455-4447-a051-a342153a55d5
---

# PLAN - kaal-tests: a report can name what it was verified against

## Why

BOOTS' release PLAN (finding F7) needs to bind an Observer report to a release: the source revision and the digest of the exact artifact. `kaal-tests/observer@1` has no field that names its subject, so a GREEN report cannot be told from a GREEN report about another revision or artifact, and every release block stays UNKNOWN. The need is real and general: any consumer that releases, ships or confirms needs the binding.

## Move: current to intended

One requirement in the enduring solution, REQ19, with a target Case beside it. The gap GAP1 and its change Case are the only parts that live in this Change.

- **An additive `subject`.** `kaal-tests verify` takes `--revision <commit>` and optionally `--artifact <digest>`, and the report then carries `subject: { revision, artifact? }`, for the guid, the package-directory and the record forms.
- **Declared, not discovered.** TESTS has no Git, OS or GitHub behaviour (HOSTS owns them), and a Case runs against sources, not against a tarball. So TESTS records the subject the consumer declares, verbatim. It does not read the repository, hash the artifact or check that either exists. Whether the subject is the release is the consumer's judgement, as with every other fact in the report.
- **Strict form, never repaired.** A revision is a full lowercase hexadecimal commit id (40 or 64 characters) and an artifact digest is `sha256:` followed by 64 lowercase hexadecimal characters. Anything else is a command error through the SHARES contract (ERROR, exit 3, no report), so a malformed subject can never be mistaken for a bound one. `--artifact` without `--revision` is also an error.
- **No subject, no change.** Without the options the report has no `subject` field and is exactly today's report, so the frozen reports and every consumer stay as they are. The field is additive: the schema name stays `kaal-tests/observer@1` and a consumer that does not know the field ignores it. Consumers that need the binding, such as BOOTS' release Cases, treat a report without a matching subject as UNKNOWN; that is their rule, not TESTS'.
- **Exit codes and the verdict are unchanged.** The subject does not enter the SHARES mapping and the report holds no verdict.
- **Skill.** The Skill names the two options, which needs an eval re-run because the Skill hash is pinned by an eval Case. It is the DO's part.

## What this Change contains

- REQ19 with its target Case beside it (subject present for each form, absent without options, strict values refused).
- [GAP1](gaps/GAP1-report-names-its-subject.md) (target REQ19) with its own change Case on a different fixture. Both Cases are RED today.

## Out of scope

Computing or verifying a revision or digest, signing or attesting a report, a second schema version, how a consumer binds a report to a release, and any change to the SHARES mapping. No DO is authorized, and it starts after the CHG7 promotion.
