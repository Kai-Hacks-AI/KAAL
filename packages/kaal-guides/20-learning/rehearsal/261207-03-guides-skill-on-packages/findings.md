# Independent eval 2 (Antigravity): the guides Skill used to review PACKAGES' Skill

Run on 7 December 2026 at commit `09bd172601b2a3cea8bcd1799c7feadbfb72c88b` (head of `claude/guides-chg4-do`, DO #4289). Exploratory: N = 1 per arm, model identity and sampling settings not exposed by the harness, no repository edit, no GitHub change. Recorded from the evaluator's chat report; run records stay in its scratch workspace. The evaluator's prompt itself named the qualitative dimensions (trigger specificity, actionability, agreement with `help` and the commands, KAAL/LASER spirit), so it supplied much of the review method; that limits what the run says about the guides Skill's own contribution.

## Build and reproducibility

Built twice from a fresh archive (Node v24.23.0, npm 11.21.3, GNU tar 1.35, `skills-ref==0.1.1`): bootstrap PACKAGES from source, Pick and Pack both `kaal-guides` and `kaal-packages`, install both tarballs in a clean consumer. Both builds agreed byte for byte.

| Artifact | Value |
|---|---|
| `kaal-guides` Pick `contentIntegrity` | `sha512-v3kfkk5o/0w9+d7YwDmeRvz9HF91n6NmJLP3F7W1qkP4cFMHCmI4xkMZz2KItjd5f9oi/K7jpSW9QS2R8VLFSA==` |
| `kaal-packages` Pick `contentIntegrity` | `sha512-PPuK5Hye9cPPH9K16JROA8wmTvGAE3ZtCpkOJcEvTyRIh5KnV7ybUa3CFhSGraeZiAa7/G5ukbwwTkUzDC+5TQ==` |
| guides tarball sha256 | `24310fc81e0f1731e499c3237aafbef8682ba87e3b3010ebc38175fd284b0029` |
| packages tarball sha256 | `c93e0ce956aeee2830e77f89f8be24d46d7ec1095b8906ccbad43549f90b24fb` |
| `dist/skills/kaal-guides/SKILL.md` sha256 | `ebb8ddd2d11adef5fc89e3f44c3c54b261c604fb3396ba762855eda3bf777e5b` |
| `dist/skills/kaal-packages/SKILL.md` sha256 | `6570723701d938b2def54357d28389a960e5aef03ddd1990a51727d99753d69a` |

## Arms

Same task in both arms: run `kaal-guides verify skill` on PACKAGES' assembled Skill (`dist/skills/kaal-packages`), then review beyond the rules and return findings, not a verdict. **Without:** the built `kaal-packages` and the `kaal-guides` command only (the guides Skill's prose removed). **With:** both packages installed and the guides Skill available. Fresh session per arm, identical tools, `GITHUB_TOKEN` unset.

Both arms: `kaal-guides verify skill dist/skills/kaal-packages` gave COMPLETED / PASS, exit 0, no diagnostics. The subject Skill was unchanged afterwards (checked with `diff -rq`).

## Findings, both arms (8)

1. `ship` and `confirm` are not documented in `SKILL.md` and `references/shipping.md` (flags, JSON shapes, `mechanism: "local"`); the description understates `ship` and omits `confirm`.
2. `kaal-packages help` exits 2 and its usage line omits `--policy`, `--protection` and `--expect`.
3. `references/package-standard.md` line 28 carries a stale internal id ("once REQ9 lands") that contradicts the next sentence and `scripts/build.mjs`.
4. `package-standard.md` omits `kaalBuild.skill` and the `bundleDependencies` and no-symlink checks.
5. `SKILL.md` under-specifies `pick` output locations, exit codes and `--compiler`, and that `pack` prints JSON to stdout.
6. `shipping-npmjs.md` says "the npm publishing config reader" without naming `scripts/publishing-config.mjs` or `readPublishingConfig(consumerRoot)`.
7. Layout and `evals/` hygiene conform to the KAAL/LASER spirit.
8. (Description scope, as 1.)

## Only the With arm

- `kaal-packages/SKILL.md` omits the frontmatter `license` that the guides license policy expects (default MIT). The evaluator rates it Medium on whether the omission is intentional; the CPO reads it as an observation, not necessarily a defect.
- `package-standard.md` contradicts itself on whether `manifest.version` is required (line 5 against line 10 and `kaal-packages.mjs`).
- The `kaal-shares/result@1` result contract for `ship` and `confirm` is not mentioned in the Skill.

## Only the Without arm

- The name `BOOTS` is unexplained in `package-standard.md` (a minor self-containment leak).
- The scripts resolve `new URL('../../../', import.meta.url)` and import `@kaihacksai/kaal-shares`, so they are not runnable outside an installed package.
- The refusal of runtime `.ts` files in `pick` is not documented.

## Wrong or unsupported findings

None. The evaluator checked every finding of both arms against the built files and the command's behaviour.

## What it supports

A deterministic PASS from GUIDES with substantial qualitative deficiencies found by both arms: structural validity is not the same as quality. The guides Skill added a license-policy signal and anchored the review in `skill-validity.md`, but little else, because the prompt already supplied the method. Not statistical separation, not a pass rate, not generalisation to other models.

## Routing (CPO, 7 December)

PACKAGES: route the findings into its backlog and reconcile with Changes already under way (command help, distribution, SHARES alignment); no duplication. GUIDES: a genuine gap in guidance for assessing the substance of a Skill; propose a qualitative review approach separately from CHG4, keeping Verify, Review and Evaluate apart. No new Change is authorized.
