---
id: CHG5
guid: be42fd8e-e0ac-433a-b5ed-6ba2da2fc96c
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 18435501-f080-439f-8835-d05e3f9c432e
    kind: planned
    reason: GAP1 - there is no status derived from the Release Cases; RED until the CHG5 DO
  - guid: 5c663911-58b9-444b-94cd-38d4ed2f0f2f
    kind: planned
    reason: GAP2 - the reusable Release checks do not exist; RED until the CHG5 DO
---

# PLAN CHG5 - a release's state is derived from the Cases that verify it

## Why

Replans CHG5 (Owner/CPO, 12-11 and 12-12). The first plan computed the status inside the command from Change facts, which put CHANGES' meaning into RELEASES and left no Case verifying the release. The model now is: a Release object is declared intent; its state is never declared, it is derived from the observed results of the Release's own Cases (`Release <-verifies- Case`); readiness is reversible while the release is open; the correctly identified Git tag establishes permanent closure and freezes composition; publication is a separate observation, out of this Change. RELEASES stays autonomous: it ships reusable checks, each package owns its Release objects and independently executable Cases, and no delivered package depends on RELEASES.

## The Release Cases

Beside the Release object, in `02-releases/` (never shipped). A Case carries `verifies: [<release guid>]` and a `role` in its frontmatter (RELEASES defines the three roles). Each is independently executable, takes its evidence through an explicit contract, produces its own verdict, never needs another Case first, and gives UNKNOWN for missing evidence.

| Role | GREEN | RED | UNKNOWN |
| --- | --- | --- | --- |
| `tag` | the expected tag `<package name>@<release version>` exists, its commit is on main, and the tree at that commit holds a Release object with this release's guid and version | no such tag, proven from a complete tag list; or a tag whose commit is not on main, or whose commit holds no Release object with this guid and version (named in the diagnostic) | no tag list, an incomplete one, or no evidence of the tagged commit's Release objects |
| `referenced` | at least one Change references the release | none does, from complete discovery | discovery incomplete |
| `outstanding` | every referencing Change is done (none: vacuously) | a referencing Change is proven not done | completion evidence missing for a referencing Change |

Discovery of Changes is by frontmatter `kind: change` and the release guid in its `release`, independent of directory layout. A Change is done when the Cases that verify it succeed, by the generic tracing rule and the Observer report supplied, not by CHANGES logic; a referencing Change that no Case verifies has no completion evidence (UNKNOWN). The pilot reads tag evidence from a supplied list; reading Git through HOSTS (permitted) is a later Change.

## The state, derived

| tag | referenced | outstanding | state |
| --- | --- | --- | --- |
| GREEN | any | RED | `closed`, with finding `outstanding-work` |
| GREEN | any | UNKNOWN | `closed`, with finding `work-evidence-missing` |
| GREEN | any | GREEN | `closed` (finding `work-evidence-missing` if `referenced` is UNKNOWN) |
| RED | RED | any | `not-started` |
| RED | GREEN | RED | `open` |
| RED | GREEN | GREEN | `ready` |
| RED | GREEN | UNKNOWN | `unknown` |
| RED | UNKNOWN | any | `unknown` |
| UNKNOWN | any | any | `unknown` |
| (a Case has no result in the report) | | | treated as UNKNOWN in its column |

A proven valid tag establishes `closed` even when the `referenced` or `outstanding` results are UNKNOWN or missing from the report (no Case, no report): the missing work evidence is reported as a finding (`work-evidence-missing`), never as an `unknown` state. Only an UNKNOWN or missing `tag` result makes the state `unknown`.

Closure is permanent: missing or inconsistent work evidence is a finding on `closed`, never a reopening and never an automatic repair. Reconciling is correcting completion evidence or reassigning the unfinished work to an unclosed release.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-status-command.md) | Nothing says where a release stands. | REQ5 (guid `0f65a503-e83f-4204-a51d-2c6194909879`, named by the gap): `kaal-releases status --root <package> --report <file>` maps the observed results of the Cases that verify each release, by the table above. |
| [GAP2](gaps/GAP2-release-checks.md) | There are no Release Cases or checks. | REQ10 (states the three checks; guid `cda181a3-a6d0-4dec-b0ec-d4979c6032f5`, named by the gap): `kaal-releases check <tag\|referenced\|outstanding>` gives the verdict of each role from its explicit evidence. |

## What the DO does

- `status` reads the Release objects (frontmatter `kind: release`, `id`, `guid`, `version`, wherever `02-releases` keeps them, never by path), the Cases whose frontmatter `verifies` the release guid (with their `role`), and a supplied Observer report (`kaal-tests/observer@1`, `cases` by Case guid and `complete`). It runs no Case and needs TESTS neither installed nor invoked; no report, or a role without a result, is UNKNOWN. Answer: `detail.releases`, one `{ id, guid, version, state, findings, cases }` each; PASS when every release has a state other than `unknown`, UNKNOWN otherwise, ERROR on misuse. The release id is narrative and may change; the guid is the reference.
- `check` is one command per role under the SHARES contract (PASS for GREEN, FAIL for RED, UNKNOWN): `check tag --root <package> --release <guid> --tags <file>` with the tag list `{ complete, tags: [{ name, commit, onMain, releases: [{ guid, version }] }] }` (`releases` = the Release objects found at the tagged commit, supplied by the composition from the tag's tree; absent is UNKNOWN); `check referenced --root <package> --release <guid>`; `check outstanding --root <package> --release <guid> --report <file>`. Files only: no Git, no registry, no CHANGES or TESTS.
- Adds REQ5 and REQ10 and their permanent Cases, documents the command, the roles and the Case shape in the Skill and README, and gives kaal-releases' own Release object (REL1) its three Cases beside it as the first user of the mechanism.
- Standalone deployment is acceptance evidence (below). No new dependency; the package keeps SHARES only.

## Acceptance evidence

- A fixture for every row of the state table, and for each check outcome (GREEN, RED, UNKNOWN), with missing or incomplete evidence never GREEN and never RED.
- Each check run alone, in either order, with the same verdict; `status` over a report with a work role missing answers `closed` with a finding when the tag is proven, and `unknown` otherwise.
- Renumbering the release id (guid unchanged) changes no state; a Change that points at the old `REL<n>` text resolves to nothing.
- Standalone deployment: the package built and installed alone with only its permitted dependency (SHARES), the checks and `status` run from another directory.
- One real run on kaal-releases REL1 with its Cases: no tag yet and no Change referencing it, so `not-started` or `unknown` as the evidence stands.
- A valid tag with the work Cases missing or UNKNOWN is `closed` with a finding; a tag whose commit lacks the Release object, or holds it with another guid or version, is RED, and a tag list without the commit's Release objects is UNKNOWN.

## Needs (stated, not placed)

- **CHANGES:** make `kind: change` required in `change.md`, and define Change completion as the success of the Cases that verify the Change, with how that evidence is supplied. Until then every referencing Change is UNKNOWN on real data; the pilot proves the mapping on fixtures with stand-in verifying Cases and does not assume the evidence exists.
- **TESTS and Engineering:** run the Release Cases and produce the Observer report (composition is Engineering's); wire the state into the info row; supply the tag list from Git.
- **HOSTS:** none for the pilot; a later Change reads the tag list through HOSTS.

## Not here

No WIRE, ruleset, tag or publication; no registry or `published` observation; no scope-freeze enforcement or automatic reopening or repair; no roll-up across packages; no other work kinds than Changes; no change to `route` or `next`; no shared `status` standard and no status for another capability's objects.
