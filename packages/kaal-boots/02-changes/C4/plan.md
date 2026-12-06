# PLAN - KAAL BOOTS owns the CASE standard

## Intent

A consumer that runs `kaal init` receives the KAAL CASE standard from BOOTS, and any capability can apply that standard without depending on BOOTS.

## Current and target

CASE, the four parallel concepts Capability, Agent, Skill and Exchange, is today defined by Core (`packages/kaal-core/payload/core/CASE.md`), and Core bootstraps it. [BOOTS #3791](https://github.com/Kai-Hacks-AI/KAAL/pull/3791) assigned BOOTS the definitions, but BOOTS ships none: it only installs Skills. Its PLAN names the fourth concept Expectations, and this PLAN follows the Owner's current wording, Exchanges, and settles that name in the standard.

Target: BOOTS owns the CASE standard as plain Markdown definitions shipped in the package, one per concept, and `kaal init` writes them under the consumer's `.kaal/` and registers a link to them in the consumer's agent instructions. The standard states what each concept is and that none is a kind of another. It asks nothing of a capability beyond following it: no import of BOOTS, no runtime dependency. Core's copy is not touched. Existing capabilities do not migrate.

## Test Case

Every Case uses the public interface only: the installed package, `kaal init` and the files it writes.

- REQ2: in a clean consumer with only the BOOTS tarball, `kaal init` succeeds. Starting from the consumer's agent instructions, follow the registered link and find four definitions: Capability, Agent, Skill and Exchange. A repeated `kaal init` leaves one registration and the same files.
- REQ3: each definition states what its concept is, and none states that it is a kind of another.
- REQ4: a fixture capability package that follows the standard is installed beside BOOTS, and its manifest lists no dependency on BOOTS. It is also installed without BOOTS, and the standard's own instructions still apply to it.

## Scope

Requirements and Cases (RED) plus the standard's wording only; the DO ships `kaal init` and the definitions. Core's retirement of its CASE copy, the migration of existing capabilities and Engineering's enforcement are separate Changes. The fourth concept's name is settled here and recorded in REQ2.
