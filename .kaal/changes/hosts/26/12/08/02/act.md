# ACT - HOSTS CHG15: a HOSTS Case says what it targets, and the run chooses

This retrospective covers [CHG15](../../../../../../../packages/kaal-hosts/02-changes/CHG15/plan.md): PLAN [#4385](https://github.com/Kai-Hacks-AI/KAAL/pull/4385) and DO [#4395](https://github.com/Kai-Hacks-AI/KAAL/pull/4395). Every Case that touches the operating system declares `hosts: abstraction: os` and `target: [real]`; TC7 and TC8 declare `github` and `target: [fake]`, import no fake and read `HOSTS_TARGET_GITHUB`. The run chooses the target, and a missing or unsupported target is UNKNOWN, never GREEN. TC56 verifies the declaration rules.

## Liked

TC51 and TC52 (the gap Cases) turned GREEN, and the GitHub Cases pass with the run starting the in-process fake.

## Learned

- The first design (a global-setup fake farm) was blocked by TC50, which pins the `test` script to plain `node --test`. The Case now reads the environment and a shared helper starts the fake only when the target is `fake`.
- Windows failed TC51 and TC56 because the front matter was read with CRLF line endings. The Cases now normalise line endings.
- The GitHub fake's JSON and image fixtures cannot be emitted by the single declared TypeScript build, so Kai chose TypeScript fixture modules (CHG16).

## Lacked

- No Case runs the GitHub abstraction against the real GitHub. TC7 and TC8 support `fake` only, so real GitHub stays UNKNOWN.

## Longed For

A real-GitHub run of the same Cases, when a key and a place for it are authorized.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion.
