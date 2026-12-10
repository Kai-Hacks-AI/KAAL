---
id: CHG33
guid: 3acd40e5-189d-41bb-bf8d-854bc9b0249a
---

# PLAN - one workflow shape for every capability: an impact decision from a conf per package, open rows that inform, and a prepare that branches into the active Change and the standard

## Why

Kai (12-10, in chat): a capability's workflow should bother about its plans (Changes, releases) only when there is impact, and otherwise stay quiet. A capability does not know its targets, so its standard Tests and Controls are target-agnostic; Engineering, the consumer, wires the targets. Each capability today carries its own path filters and its own planned rows (CHG26, CHG31), and the targets (operating systems, GitHub fake or real) are written into each workflow.

## The shape (agreed in chat, 12-10)

For a capability `<cap>`:

- `identify <cap> impact`: decides impact. No impact: the workflow stops, and every later row is skipped and says why.
- `open <cap> releases` and `open <cap> changes`: information only, **never required**. What is open comes from the machinery of kaal-releases and kaal-changes; Engineering prototypes it until they supply it.
- `prepare <cap>`: the fail-fast gate, with two branches under it:
  - `active <cap> change` (only a Change the pull request is carrying or that is active is relevant; an open Change that is not active is information): `verify <cap> change`, then `verify OS` (matrix) and `verify GitHub (fake)` under it.
  - `verify <cap> standard` over the target matrix: the capability's standard Tests and Controls, target-agnostic, run for every target the conf names.
- `validate` is a guided review, not a command, so it has no row.

## From

1. Each workflow decides by its own trigger paths and carries its targets in its own YAML.
2. `planned <cap> changes|releases` rows (CHG26, CHG31) are Engineering's own script and report whatever the folders hold, active or not.
3. STD1 (`standard.md`) fixes row names and results, but says nothing of impact, of open rows, or of where targets come from.

## To

1. **A conf per package, in the consumer's config, with the rules of `release.conf`.** `<folder>/.kaal/config/<cap>.conf` (for example `.kaal/config/hosts.conf`) names the targets the consumer wires for the capability, one `key = value` line each (`os = linux windows macos`, `github = fake`), `#` for comments. The nearest conf above a path wins, it is read from a checkout of `main` and never from the delivery being judged, a conf at the repository root means always on, and a conf in a subfolder means `identify` decides by the changed paths. The capability never reads it: only Engineering wires its content.
2. **An impact resolver** (`engineering/.kaal/wiring/workflows/impact.sh`, prototype): from the main checkout, the capability and the changed paths it answers JSON `{capability, impact, reason, conf, targets, rows}`: impact is true when a root conf exists or a changed path lies under a subfolder conf's folder; with no conf there is no impact; a conf that cannot be read or is malformed is UNKNOWN (exit 2) and never a silent no. `rows` lists every row of the shape above by its fixed name, each with `runs` and `reason`, so the decision of STD1 item 2 holds for the whole tree.

   Semantics (amendment 1, CPO/Owner 12-10; prototype mechanics, not the future supplier contract):
   - **All applicable configurations, never the first.** Every changed path takes its own nearest conf; a path with none contributes nothing. `configs` lists each applicable conf with its folder and the paths it covers, and `targets` is the union of their targets per key, so a delivery that touches several packages is verified for every target any of them wires. Impact is true when at least one path has a conf (or, with no changed path, when a root conf exists).
   - **Active Changes are contexts, not a flag.** `changes` lists the current Change contexts of the delivery, zero, one or several: one per Change folder (`<scope>/02-changes/<CHGn>` or `03-changes`) that a changed path lies in, each with `id`, `folder`, `scope` and `relevant`. A context is relevant to the capability when a conf of the capability covers its folder (the nearest conf above it); a Change of another capability's scope is carried but not relevant. `active <cap> change` and `verify <cap> change` run when at least one context is relevant, and say which by id. Which capability a Change belongs to is for CHANGES to define later; until then the conf coverage is the prototype's stand-in.
3. **STD1 gains the shape** as an amendment: the row grammar above, info rows never required, a row below `prepare` is skipped with a stated reason when its branch has no work, and `validate` is not a row. Existing workflows (hosts, releases, guides, publishing) are not changed by this Change: each moves to the shape by its own small Change and its own WIRE, in the order Kai names, so current plans (CHG30, CHG32, the route steps, the HOSTS release) stand as they are.
4. **Open rows come from the machinery when it exists.** Until then `open <cap> changes|releases` is the prototype of `planned-check.sh`, restricted to information, with the active Change told apart from the open ones by the Changes the pull request carries (`identify`'s `changes`, STD1 item 2).
5. **Changes the workflow standard and the resolver only.** No WIRE, no ruleset, no required check, no change of an existing workflow.

## Decided (Owner/CPO, 12-10)

- The conf syntax in item 1 (`key = value`, space-separated lists) and the conf name per capability (`<cap>.conf`).
- The fixed-name aggregate for a target matrix (STD1 item 1 already requires one for anything required): `verify <cap> standard` as the aggregate of its matrix.
- The impact row is named `identify <cap> impact` everywhere: this PLAN, `standard.md` and the Cases (TC607, TC608 already use it).

## Needs

| Block | Need | Owner |
| --- | --- | --- |
| [BLK1](blocks/BLK1-open-changes.md) | A machine answer to which Changes of a capability are open and which are active. | CHANGES |
| [BLK2](blocks/BLK2-open-releases.md) | A machine answer to which releases of a capability are open. | RELEASES |
| [BLK3](blocks/BLK3-standard-tests-target-agnostic.md) | The capability's standard Tests and Controls run without knowing a target and take the target from the consumer's call. | each capability |

## Because

Impact is a property of the delivery, not of a workflow; one resolver and one conf grammar remove the per-workflow path filters, and the capability stays ignorant of how it is wired.

## Cases

[TC607](gaps/GAP1-impact-is-decided-from-the-conf.case.test.ts) verifies [GAP1](gaps/GAP1-impact-is-decided-from-the-conf.md) and [TC608](gaps/GAP2-the-decision-lists-the-whole-tree.case.test.ts) verifies [GAP2](gaps/GAP2-the-decision-lists-the-whole-tree.md). Both RED today: there is no resolver.

## Out of scope

Moving an existing workflow onto the shape, any WIRE or ruleset, the machinery of CHANGES and RELEASES, and the capabilities' own standard Tests (each capability's own small PLAN).
