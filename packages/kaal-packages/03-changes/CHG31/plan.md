# PLAN - CHG31, a package declares its consumer AGENTS.md

## Intent

PLANS CHG8 (#4922), by CPO and Owner direction: the package standard must say how the consumer's AGENTS.md is made. It is not the development AGENTS.md at the root of the repository package. Today GUIDES ships its root AGENTS.md by listing it in `files`, which copies the development file through, and the Owner reads that as contradicting the intent. The convention is PACKAGES'. PLANS (and GUIDES, later) adopt it; they do not invent one.

This Change states the convention and nothing else. It adds no verb, no result shape and no new family of keys.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-declare-the-consumer-agents.md) | The standard is silent. A package that lists the root `AGENTS.md` in `files` ships its development file. | The build declaration names the consumer AGENTS.md source. Pick places it as `dist/AGENTS.md`, a sibling of `skills/`, and the receipt covers it. |

Change Case: [TC79](gaps/GAP1-declare-the-consumer-agents.case.test.ts), RED until the DO: the declared file is the delivered file and not the development file, the receipt covers it, an undeclared package is unchanged, and a missing source, a directory and a source outside the package yield no successful receipt. Requirement [REQ30](../../11-requirements/req30.md). The DO promotes an enduring Case that verifies REQ30 (registered on its row in `requirements.md`); TC79 dies with the Change.

## The convention

Follow the pattern already on main: the consumer declares the build and Pick executes it. The Skill is declared in the manifest as `kaalBuild.skill {name, source}` and Pick assembles it at `skills/<name>/` (REQ10). The consumer AGENTS.md is declared the same way, next to it:

```json
{
  "kaalBuild": {
    "language": "typescript",
    "project": "tsconfig.json",
    "output": "runtime",
    "skill": { "name": "kaal-plans", "source": "13-source/skills/kaal-plans" },
    "agents": { "source": "13-source/agents/AGENTS.md" }
  }
}
```

- `agents.source` is a package-relative path to a regular file inside the package. Pick copies it unchanged to `dist/AGENTS.md`, replacing the development `AGENTS.md` the staged root may hold. The delivered root therefore holds the consumer file, next to `skills/`, and the development file at the repository root is never the delivered one.
- The file is an ordinary delivered file: the receipt lists it with its integrity, the content digest covers it, Pack packs `dist` unchanged. `files` still lists `AGENTS.md` so the tarball holds it, exactly as `files` lists `skills/` today.
- Pick refuses (no successful receipt) when the source is missing, is not a regular file, or is outside the package, as it refuses a missing Skill source today.
- A package with no `agents` declaration is delivered as before. Whether a package that lists `AGENTS.md` in `files` without the declaration should become needs-fix is not decided here: it would break GUIDES until GUIDES declares its own, so it is a follow-up for Kai.

**Alternative for Kai to choose:** a fixed-file convention instead of a declared field, for example "the consumer AGENTS.md is `13-source/AGENTS.md`", with no manifest key. It needs no new field, but it names a location PACKAGES then owns and cannot be moved without a PLAN, and it does not follow the pattern "the consumer declares, Pick executes" that `kaalBuild.skill` and the build use. This PLAN recommends the declared field.

## For PLANS: declaring the Skill

PLANS needs nothing new for its Skill (BLK1 of PLANS CHG8). A package declares `kaalBuild.skill {name, source}` as above, where `source` is a folder holding `SKILL.md` (and `libs/`, `assets/`, `scripts/`, `evals/`, `references/` as it needs them). Pick assembles it into `dist/skills/<name>/` and the package lists `skills/` in `files`. The declaration needs a `kaalBuild` with `language`, `project` and `output`, as REQ10 and the standard state. For the PLANS package the Skill name is `kaal-plans`.

## Needs and order

No block: the Change reads only what PACKAGES owns (REQ10's build declaration and Pick). The DO may start once this PLAN is on its collector and approved.

## Scope

PLAN only. The DO adds the declaration to Pick's build, the enduring Case and the standard's text (`package-standard.md`). It does not touch GUIDES, PLANS or any other package: they adopt the declared field in their own Changes. No publication, WIRE, permission or ruleset change.
