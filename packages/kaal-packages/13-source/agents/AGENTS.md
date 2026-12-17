# Agent instructions: KAAL PACKAGES

Use `kaal-packages` to qualify a source package, pack it, and prepare its delivery. The detail lives in the Skill: read [KAAL PACKAGES](skills/kaal-packages/SKILL.md) and its [package standard](skills/kaal-packages/references/package-standard.md) before you act.

## Commands

Run `npm exec --offline -- kaal-packages <command>` from the project that has this package installed. `kaal-packages help` and `kaal-packages <command> help` give the usage.

- `pick <package-dir>` qualifies a source package and prepares what would be packed. A package that is not ready is reported with its findings.
- `pack <pick.json>` packs what Pick selected, unchanged, into a tarball and writes a receipt.
- `ship` delivers exactly the packed tarball, only with an authorization the Owner gave. You never create that authorization.
- `confirm` compares what a destination holds with the receipt. It only reads.
- `list <folder>` lists the packages under a folder that declare themselves KAAL packages.

## Reading results

Every command prints one `kaal-shares/result@1` result and exits with a code that matches it: 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR. Read the verdict, not only the exit code, and report Pick's own report from `detail.report`.

UNKNOWN means the evidence needed to decide was missing or unreadable. It is not a pass and not a failure: report what is missing and stop, do not guess and do not repeat the command hoping it changes.

## Boundaries

- Do not publish, tag, or stage anything unless the Owner authorized that exact artifact for that destination. A missing or mismatched authorization is a refusal, not an obstacle to work around.
- Do not edit a receipt, an authorization, or the tarball Pack produced.
- Report a failure as it is. Do not describe a failed or unknown check as passed.
