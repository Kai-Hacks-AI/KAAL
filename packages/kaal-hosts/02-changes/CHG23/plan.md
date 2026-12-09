---
id: CHG23
guid: 24c13da7-1ee2-4f21-9951-defc7ebf3ef2
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 0f44c278-6509-4a6f-aa26-17e3e3b7335f
    kind: planned
    reason: GAP1 - HOSTS cannot read the versions staged on npmjs for a package; RED until the CHG23 DO
  - guid: d74d0768-7fbb-466e-9328-6856a18db601
    kind: planned
    reason: GAP2 - HOSTS cannot read the trusted publisher configuration of an npmjs package; RED until the CHG23 DO
---

# PLAN - HOSTS reads staged versions and trusted publisher configuration on npmjs (rc.1)

## Why

Owner direction (Kai, 2026-12-09, valid for all 0.0.1-rc.1): HOSTS and SHARES rc.1 are published through the npmjs staging workflow. Before staging, it must be established that the package exists, that the correct trusted publisher is configured with staging-only permissions, and that the version is available. Missing or inconclusive evidence blocks staging; there is no fallback to manual publication. Kai's correction: an Owner declaration is authorization, not verification of configuration. Two observations are therefore missing from HOSTS (CHG18 gave it `viewPackage`, `fetchTarball`, `stagePublish`, `npmPack`):

1. "The Owner approves the staged publication" can only be read if the staged versions can be read. Today `viewPackage` reports `stagedVersions: null`, so that step reads UNKNOWN.
2. "The correct trusted publisher is configured" needs an observation of the configuration, not a declaration.

HOSTS stays generic: the caller passes the package name (and optionally a registry), HOSTS returns what npm states, with no release meaning. It decides no version, tag, dist-tag or what "correct" means; the caller compares the observation with its own declaration.

## What npmjs exposes (checked 2026-12-09; the npm docs host is not reachable from this session, so this rests on the npm CLI documentation in the `npm/cli` repository and secondary reports)

- **Staged versions:** `npm stage list [<package-spec>]` lists staged versions (npm 11.15.0 or newer). It does not need 2FA, but needs write permission on the package, and the documentation says short-lived tokens (the OIDC trust tokens of a CI run) cannot run `npm stage` subcommands. A staged version does not appear in `npm view <pkg> versions` until approved. The output format and any `--json` support are **not documented**.
- **Trusted publisher configuration:** `npm trust list [package]` shows the existing configurations (npm 11.15.0 or newer; the id needed to revoke one; reported fields: id, type, file, repository, environment, permissions). Permissions are `--allow-publish` and `--allow-stage-publish`; there is no dedicated "staging-only" flag, so staging-only is the presence of `stage-publish` and the absence of `publish`. It needs write permission and an account with 2FA enabled; whether `list` prompts for an OTP, and its machine-readable output, are **not documented**.
- **So the answer to "is it readable?"** The configuration and the staged list are readable, but only by an authenticated npm user with write access to the package, through the npm CLI. They are not public registry data, and a CI run's trust token cannot read them. Neither command's output format is documented, so nothing here may be parsed on a guess.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-staged-versions.md) | `viewPackage` reports `stagedVersions: null`; HOSTS cannot say what is staged. | `listStagedVersions(name, options)` returns the staged versions npm lists for a package, exactly as npm states them (version, stage id, and every other field npm gives). Anything it cannot establish is UNKNOWN with its reason; an empty list is PASS only when npm answered successfully with nothing staged. |
| [GAP2](gaps/GAP2-trusted-publisher.md) | HOSTS cannot say which trusted publisher an npmjs package has. | `listTrustedPublishers(name, options)` returns the configurations npm lists (id, type, repository, workflow file, environment, permissions as stated). A package with no configuration is PASS with an empty list only when npm answered successfully with none; an answer it cannot establish is UNKNOWN. |

## What the DO does

- Adds REQ19 (guid `4f4c72da-be4b-4477-bf09-05b92060956c`, the target both gaps name) and its requirement Case, and the two functions in the npmjs module (CHG18), exported with declarations and README shapes (CHG19 standard).
- Runs the npm CLI by argument list without a shell (`runNode` and `npmEntry`, CHG20), non-interactive. HOSTS passes no credential on a command line and prints none; the caller's own npm configuration or environment supplies it, as for `stagePublish`.
- Reports, never guesses: UNKNOWN with a reason for an npm older than 11.15.0 (`npm-too-old`), no credential or no write permission (`not-authorized`), a token npm refuses for this command (`token-not-permitted`), a package npm does not know (`package-absent` is PASS-able only if npm states it plainly, otherwise UNKNOWN), output HOSTS cannot classify (`output-unrecognised`), and npm asking for input (`needs-input`). It never reports "nothing staged" or "no trusted publisher" because an error happened.
- Reads only: no stage, approve, reject, trust, revoke or publish command is ever run.
- **How the output is read** is decided by evidence, not by guess. The DO needs recorded real output from npm 11.15.0 or newer for: a package with staged versions, a package with none, a package with a trusted publisher configured, one with none, and the refusals above. Only the Owner can produce that (a credential with write access). The Owner is asked to run the read-only commands and attach the transcripts; nothing is changed by them. Until then the Cases run against a fake npm that follows the recorded shape, and a Case that needs the real one says UNKNOWN. If npm offers `--json`, the DO uses it; if not, the DO parses the text only where the recorded transcripts define the shape, and anything else is UNKNOWN.
- Requirement Case, on Linux, Windows and macOS with a fake npm: staged list passed through exactly (a field HOSTS does not know is kept, not dropped); empty list only on a successful empty answer; each refusal above is UNKNOWN with its reason; no command other than the two reads is run (the fake records its argv); no credential appears in any result.

## Standard check

Checked on main: HOSTS already reads npm through `npmjs.ts` with a launch parameter and a recorded fake (TC80 and `fixtures-npmjs`), and runs Node and npm through `runNode`/`npmEntry` (CHG20). The DO follows that and adds no new mechanism. `viewPackage` keeps `stagedVersions: null` (it reads the registry over HTTPS, which does not show staged versions); the staged read is a separate function because it needs the npm CLI and a credential. The README line on `stagedVersions` points at `listStagedVersions`.

## Not here

Staging, approving, rejecting, trust configuration or revocation, any WIRE, any publication, what "correct" configuration means (the caller declares and compares), release rules, and the Engineering preflight and publishing workflow (their own PLANs). Nothing here authorizes a registry change.
